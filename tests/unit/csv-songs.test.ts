import { describe, expect, it } from 'vitest';
import { exportSongsCsv, importSongsCsv, type CsvSongInput } from '../../src/shared/csv-songs.js';

describe('CSV Songs (H5.3)', () => {
    it('importa 1.000 filas y reporta errores línea por línea', () => {
        const lines = ['title,artist,album,durationSec,genre'];

        for (let i = 1; i <= 1000; i += 1) {
            if (i === 120) {
                lines.push(`Song ${i},,Album,180,Synth`); // falta artist -> línea 121
            } else if (i === 500) {
                lines.push(`Song ${i},Artist,Album,0,Synth`); // durationSec inválida -> línea 501
            } else if (i === 999) {
                lines.push(`Song ${i},Artist,Album,abc,Synth`); // durationSec no numérica -> línea 1000
            } else {
                lines.push(`Song ${i},Artist ${i},Album ${i},${120 + (i % 90)},Electronic`);
            }
        }

        const result = importSongsCsv(lines.join('\n'));

        expect(result.totalRows).toBe(1000);
        expect(result.valid).toHaveLength(997);
        expect(result.errors.map((e) => e.line)).toEqual([121, 501, 1000]);
    });

    it('exporta y reimporta valores con comas y comillas dobles', () => {
        const songs: CsvSongInput[] = [
            {
                title: 'Echo, "Part 1"',
                artist: 'Rizumu Lab',
                album: 'Night\nSessions',
                durationSec: 215,
                genre: 'Ambient',
            },
        ];

        const csv = exportSongsCsv(songs);
        const imported = importSongsCsv(csv);

        expect(imported.errors).toEqual([]);
        expect(imported.valid).toEqual(songs);
    });
});
