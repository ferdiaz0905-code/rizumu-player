import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openOperationLog, writeJsonBackup } from '../../src/shared/operation-log.js';

const tempDirs: string[] = [];

async function createTempDir(): Promise<string> {
    const dir = await mkdtemp(join(tmpdir(), 'rizumu-op-log-'));
    tempDirs.push(dir);
    return dir;
}

afterEach(async () => {
    vi.restoreAllMocks();
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        if (dir) {
            await rm(dir, { recursive: true, force: true });
        }
    }
});

describe('OperationLog (H5.2)', () => {
    it('abre el archivo, escribe líneas JSON en orden y cierra limpiamente', async () => {
        const dir = await createTempDir();
        const logPath = join(dir, 'data', 'operaciones.log');
        const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => { });

        const log = await openOperationLog(logPath);
        await log.write({ action: 'create', entity: 'song', id: 1 });
        await log.write({ action: 'update', entity: 'song', id: 1 });
        await log.write({ action: 'delete', entity: 'song', id: 2 });
        await log.close();

        // close() debe ser idempotente (segunda llamada no falla)
        await expect(log.close()).resolves.toBeUndefined();

        // Verifica que se imprimió el descriptor fd al abrir
        expect(infoSpy).toHaveBeenCalledTimes(1);
        expect(String(infoSpy.mock.calls[0]?.[0])).toMatch(/fd=\d+/);

        const raw = await readFile(logPath, 'utf8');
        const lines = raw.trim().split('\n');
        expect(lines).toHaveLength(3);

        const parsed = lines.map(
            (line) => JSON.parse(line) as { timestamp: string; action: string; entity: string; id?: number },
        );

        expect(parsed.map((item) => [item.action, item.entity, item.id])).toEqual([
            ['create', 'song', 1],
            ['update', 'song', 1],
            ['delete', 'song', 2],
        ]);

        for (const item of parsed) {
            expect(Number.isNaN(Date.parse(item.timestamp))).toBe(false);
        }
    });

    it('conserva registros previos al reabrir en modo append', async () => {
        const dir = await createTempDir();
        const logPath = join(dir, 'operaciones.log');
        vi.spyOn(console, 'info').mockImplementation(() => { });

        const firstLog = await openOperationLog(logPath);
        await firstLog.write({ action: 'create', entity: 'song', id: 10 });
        await firstLog.close();

        const secondLog = await openOperationLog(logPath);
        await secondLog.write({ action: 'delete', entity: 'song', id: 10 });
        await secondLog.close();

        const lines = (await readFile(logPath, 'utf8')).trim().split('\n');
        expect(lines).toHaveLength(2);
    });

    it('lanza error si se intenta escribir después de cerrar', async () => {
        const dir = await createTempDir();
        const logPath = join(dir, 'operaciones.log');
        vi.spyOn(console, 'info').mockImplementation(() => { });

        const log = await openOperationLog(logPath);
        await log.close();

        await expect(log.write({ action: 'create', entity: 'song', id: 99 })).rejects.toThrow(
            /cerrado/i,
        );
    });

    it('escribe un respaldo JSON legible con writeJsonBackup', async () => {
        const dir = await createTempDir();
        const backupPath = join(dir, 'backups', 'songs.json');
        const payload = {
            exportedAt: '2026-12-20T00:00:00.000Z',
            songs: [{ id: 1, title: 'Neon Sky' }],
        };

        await writeJsonBackup(backupPath, payload);

        const content = await readFile(backupPath, 'utf8');
        expect(JSON.parse(content)).toEqual(payload);
    });
});
