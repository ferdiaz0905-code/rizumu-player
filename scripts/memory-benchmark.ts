// Adaptación a Rizumu Player (H3.5):
//   La "cola" en memoria es la estructura FIFO de reproducción (siguiente canción),
//   y junto con HashTable sostiene el acceso rápido al catálogo. Medir 10.000
//   registros permite observar el crecimiento del heap por nodos, objetos y
//   referencias vivas antes y después de liberar el lote.

import { HashTable } from '../src/shared/structures/hash-table.js';
import { Queue } from '../src/shared/structures/queue.js';

interface SongRecord {
    id: number;
    title: string;
    artist: string;
}

export function loadTenThousandSongsBenchmark() {
    const queue = new Queue<SongRecord>();
    let index = new HashTable<SongRecord>();

    for (let i = 1; i <= 10_000; i += 1) {
        const song: SongRecord = { id: i, title: `Track ${i}`, artist: `Artist ${i % 250}` };
        queue.enqueue(song);
        index.set(String(i), song);
    }

    return {
        queueSize: queue.size,
        clear() {
            while (queue.size > 0) {
                queue.dequeue();
            }
            index = new HashTable<SongRecord>();
        },
    };
}
