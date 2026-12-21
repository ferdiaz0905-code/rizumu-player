// Historia H3.3 · Cola (FIFO) o cola de prioridad. Escríbela a mano.
// Úsala para procesar trabajo en orden: pedidos, turnos, notificaciones.
//
// Reto: que `dequeue` sea O(1). Pista: un arreglo con `shift()` NO es O(1).
// Si tu producto necesita prioridad, implementa un montículo (heap) binario.
interface QueueNode<T> {
  value: T;
  next: QueueNode<T> | null;
}

interface QueueNode<T> {
  value: T;
  next: QueueNode<T> | null;
}

export class Queue<T> {
  private head: QueueNode<T> | null = null;
  private tail: QueueNode<T> | null = null;
  private count = 0;

  enqueue(value: T): void {
    const node: QueueNode<T> = { value, next: null };

    if (this.tail === null) {
      this.head = node;
      this.tail = node;
    } else {
      this.tail.next = node;
      this.tail = node;
    }

    this.count += 1;
  }

  dequeue(): T | undefined {
    if (this.head === null) {
      return undefined;
    }

    const node = this.head;
    this.head = node.next;
    node.next = null;
    this.count -= 1;

    if (this.head === null) {
      this.tail = null;
    }

    return node.value;
  }

  peek(): T | undefined {
    return this.head?.value;
  }

  get size(): number {
    return this.count;
  }
}