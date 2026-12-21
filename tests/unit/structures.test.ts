// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.js';
import { Queue } from '../../src/shared/structures/queue.js';
import { HashTable } from '../../src/shared/structures/hash-table.js';


describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();

    list.append('song-2');
    list.prepend('song-1');
    list.append('song-3');

    expect(list.size).toBe(3);
    expect(list.toArray()).toEqual(['song-1', 'song-2', 'song-3']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.append(30);
    list.append(40);

    expect(list.removeAt(-1)).toBeUndefined();
    expect(list.removeAt(4)).toBeUndefined();

    expect(list.removeAt(1)).toBe(20); // medio
    expect(list.toArray()).toEqual([10, 30, 40]);

    expect(list.removeAt(0)).toBe(10); // cabeza
    expect(list.toArray()).toEqual([30, 40]);

    expect(list.removeAt(1)).toBe(40); // cola
    expect(list.toArray()).toEqual([30]);
    expect(list.size).toBe(1);

    expect(list.removeAt(0)).toBe(30); // último elemento
    expect(list.toArray()).toEqual([]);
    expect(list.size).toBe(0);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.toArray()).toEqual([]);

    list.prepend('c');
    list.prepend('b');
    list.prepend('a');

    expect(list.toArray()).toEqual(['a', 'b', 'c']);
    expect(list.size).toBe(3);
  });
});

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();

    expect(queue.size).toBe(0);
    expect(queue.peek()).toBeUndefined();
    expect(queue.dequeue()).toBeUndefined();

    queue.enqueue('track-1');
    queue.enqueue('track-2');
    queue.enqueue('track-3');

    expect(queue.size).toBe(3);
    expect(queue.peek()).toBe('track-1');

    expect(queue.dequeue()).toBe('track-1');
    expect(queue.peek()).toBe('track-2');
    expect(queue.dequeue()).toBe('track-2');
    expect(queue.dequeue()).toBe('track-3');
    expect(queue.dequeue()).toBeUndefined();
    expect(queue.size).toBe(0);
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;

    const enqueueStart = performance.now();
    for (let i = 0; i < total; i += 1) {
      queue.enqueue(i);
    }
    const enqueueMs = performance.now() - enqueueStart;

    const dequeueStart = performance.now();
    for (let i = 0; i < total; i += 1) {
      expect(queue.dequeue()).toBe(i);
    }
    const dequeueMs = performance.now() - dequeueStart;

    let first: number | undefined;
    let last: number | undefined;
    let count = 0;

    const dequeueStart = performance.now();
    for (let i = 0; i < total; i += 1) {
      const value = queue.dequeue();
      if (count === 0) first = value;
      last = value;
      count += 1;
    }
    const dequeueMs = performance.now() - dequeueStart;

    expect(count).toBe(total);
    expect(first).toBe(0);
    expect(last).toBe(total - 1);
    expect(queue.size).toBe(0);
    expect(enqueueMs).toBeLessThan(2000);
    expect(dequeueMs).toBeLessThan(2000);
  });
});


describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string>();

    expect(table.size).toBe(0);
    expect(table.has('song-1')).toBe(false);
    expect(table.get('song-1')).toBeUndefined();

    table.set('song-1', 'Neon Sky');
    table.set('song-2', 'Midnight Loop');
    expect(table.size).toBe(2);
    expect(table.has('song-1')).toBe(true);
    expect(table.get('song-1')).toBe('Neon Sky');

    // Sobrescritura de clave existente no debe inflar size
    table.set('song-1', 'Neon Sky (Remix)');
    expect(table.size).toBe(2);
    expect(table.get('song-1')).toBe('Neon Sky (Remix)');

    expect(table.delete('song-1')).toBe(true);
    expect(table.delete('song-1')).toBe(false);
    expect(table.has('song-1')).toBe(false);
    expect(table.size).toBe(1);
  });

  it('resuelve colisiones sin perder datos', () => {
    // Capacidad 1 fuerza todas las claves a la misma cubeta
    const table = new HashTable<number>(1);
    table.set('a', 1);
    table.set('b', 2);
    table.set('c', 3);

    expect(table.size).toBe(3);
    expect(table.get('a')).toBe(1);
    expect(table.get('b')).toBe(2);
    expect(table.get('c')).toBe(3);

    expect(table.delete('b')).toBe(true);
    expect(table.get('a')).toBe(1);
    expect(table.get('b')).toBeUndefined();
    expect(table.get('c')).toBe(3);
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<number>(4);

    for (let i = 0; i < 20; i += 1) {
      table.set(`track-${i}`, i * 10);
    }

    expect(table.size).toBe(20);
    for (let i = 0; i < 20; i += 1) {
      expect(table.get(`track-${i}`)).toBe(i * 10);
    }
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<number>();
    const total = 10_000;

    for (let i = 0; i < total; i += 1) {
      table.set(`key-${i}`, i);
    }

    const start = performance.now();
    for (let i = 0; i < total; i += 1) {
      expect(table.get(`key-${i}`)).toBe(i);
    }
    const elapsedMs = performance.now() - start;

    expect(table.size).toBe(total);
    expect(elapsedMs).toBeLessThan(2000);
  });
});
