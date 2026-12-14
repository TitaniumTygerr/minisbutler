export class PendingQueue<T> {
  private items: T[] = [];
  private readonly capacity: number;

  constructor(capacity: number) {
    this.capacity = capacity;
  }

  push = (item: T): void => {
    this.items.push(item);
    if (this.items.length > this.capacity) this.items.shift();
  };

  drain = (): T[] => {
    const drained = this.items;
    this.items = [];
    return drained;
  };
}
