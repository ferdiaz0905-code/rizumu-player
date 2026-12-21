// Historia H5.2 · Log de operaciones con descriptores de archivo (Unidad 3).
//
// Adaptación a Rizumu Player:
//   En el reproductor, el log de operaciones es un registro "append-only"
//   (por ejemplo en data/operaciones.log) de las escrituras de la API y del
//   catálogo (crear, editar o borrar canciones en /api/songs, generar respaldos
//   JSON de la biblioteca). A diferencia de la "cola" de reproducción (Queue en
//   memoria, FIFO para el siguiente tema), este log conserva el historial en
//   disco para auditoría y recuperación, y dentro de Docker usa data/ por tener
//   permisos de escritura.
//
// Reglas de la historia:
//   1. Abre el archivo UNA vez con `open` de 'node:fs/promises' en modo 'a' (append).
//      Eso te devuelve un FileHandle: el descriptor de archivo que el sistema operativo
//      te prestó. Imprime `handle.fd` para ver su número.
//   2. Escribe cada operación con `handle.write(...)`.
//   3. Ciérralo con `handle.close()` cuando el servidor se apague (ver H6.1 en src/app/server.ts).
//      Un descriptor que no se cierra es un recurso que el sistema no recupera.
//
// En la defensa te preguntarán: ¿qué es un descriptor?, ¿por qué hay que cerrarlo?,
// ¿qué pasa si el proceso muere sin cerrarlo?

import { mkdir, open, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export type OperationLog = {
  write(entry: { action: string; entity: string; id?: number }): Promise<void>;
  close(): Promise<void>;
};

export async function openOperationLog(path: string): Promise<OperationLog> {
  await mkdir(dirname(path), { recursive: true });

  const handle = await open(path, 'a');
  console.info(`[operation-log] Abierto ${path} con descriptor fd=${handle.fd}`);

  let closed = false;

  return {
    async write(entry: { action: string; entity: string; id?: number }): Promise<void> {
      if (closed) {
        throw new Error('OperationLog ya está cerrado');
      }

      const record = {
        timestamp: new Date().toISOString(),
        ...entry,
      };
      const line = `${JSON.stringify(record)}\n`;
      const buffer = Buffer.from(line, 'utf8');

      await handle.write(buffer, 0, buffer.length);
    },

    async close(): Promise<void> {
      if (closed) {
        return;
      }
      closed = true;
      await handle.close();
    },
  };
}

export async function writeJsonBackup<T>(backupPath: string, payload: T): Promise<void> {
  await mkdir(dirname(backupPath), { recursive: true });
  const content = `${JSON.stringify(payload, null, 2)}\n`;
  await writeFile(backupPath, content, 'utf8');
}
