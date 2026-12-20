// Historia H3.4 · Tabla hash con manejo de colisiones. Escríbela a mano.
// NO uses Map ni objetos como diccionario por dentro: el punto es construir la tuya.
//
// Pasos sugeridos:
//   1. Un arreglo de "cubetas" (buckets) de tamaño fijo, por ejemplo 64.
//   2. Una función hash que convierta la clave (texto) en un índice de ese arreglo.
//   3. Colisiones por encadenamiento: cada cubeta guarda una lista de pares [clave, valor].
//   4. Cuando el factor de carga (elementos / cubetas) pase de 0.75, duplica el arreglo
//      y reubica todo (rehash).
//
// Criterio de aceptación: búsqueda en tiempo constante promedio con 10.000 registros.

type Entry<V> = [string, V];
type Bucket<V> = Array<Entry<V>>;

const INITIAL_CAPACITY = 64;
const MAX_LOAD_FACTOR = 0.75;
const FNV_OFFSET_BASIS = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

export class HashTable<V> {
  private buckets: Array<Bucket<V>>;
  private count = 0;

  constructor(initialCapacity: number = INITIAL_CAPACITY) {
    const capacity = Math.max(1, initialCapacity);
    this.buckets = this.createBuckets(capacity);
  }

  set(key: string, value: V): void {
    const index = this.hash(key, this.buckets.length);
    const bucket = this.buckets[index];

    for (let i = 0; i < bucket.length; i += 1) {
      if (bucket[i][0] === key) {
        bucket[i][1] = value;
        return;
      }
    }

    bucket.push([key, value]);
    this.count += 1;

    if (this.count / this.buckets.length > MAX_LOAD_FACTOR) {
      this.rehash(this.buckets.length * 2);
    }
  }

  get(key: string): V | undefined {
    const entry = this.findEntry(key);
    return entry ? entry[1] : undefined;
  }

  has(key: string): boolean {
    return this.findEntry(key) !== undefined;
  }

  delete(key: string): boolean {
    const index = this.hash(key, this.buckets.length);
    const bucket = this.buckets[index];

    for (let i = 0; i < bucket.length; i += 1) {
      if (bucket[i][0] === key) {
        bucket.splice(i, 1);
        this.count -= 1;
        return true;
      }
    }

    return false;
  }

  get size(): number {
    return this.count;
  }

  private findEntry(key: string): Entry<V> | undefined {
    const index = this.hash(key, this.buckets.length);
    const bucket = this.buckets[index];

    for (let i = 0; i < bucket.length; i += 1) {
      if (bucket[i][0] === key) {
        return bucket[i];
      }
    }

    return undefined;
  }

  private rehash(newCapacity: number): void {
    const previousBuckets = this.buckets;
    this.buckets = this.createBuckets(newCapacity);
    this.count = 0;

    for (let i = 0; i < previousBuckets.length; i += 1) {
      const bucket = previousBuckets[i];
      for (let j = 0; j < bucket.length; j += 1) {
        const [key, value] = bucket[j];
        this.set(key, value);
      }
    }
  }

  private createBuckets(capacity: number): Array<Bucket<V>> {
    const buckets: Array<Bucket<V>> = [];
    for (let i = 0; i < capacity; i += 1) {
      buckets.push([]);
    }
    return buckets;
  }

  private hash(key: string, capacity: number): number {
    let hash = FNV_OFFSET_BASIS;
    for (let i = 0; i < key.length; i += 1) {
      hash ^= key.charCodeAt(i);
      hash = Math.imul(hash, FNV_PRIME);
    }
    return (hash >>> 0) % capacity;
  }
}