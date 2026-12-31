export interface PoolStats {
  available: number;
  maxCapacity: number;
  createdCount: number;
  reusedCount: number;
  releasedCount: number;
  discardedCount: number;
}

export class ObjectPool<T> {
  private readonly factory: () => T;
  private readonly resetFn: (item: T) => void;
  private readonly maxCapacity: number;
  private readonly pool: T[] = [];
  private createdCount = 0;
  private reusedCount = 0;
  private releasedCount = 0;
  private discardedCount = 0;

  constructor(options: {
    factory: () => T;
    reset?: (item: T) => void;
    initialSize?: number;
    maxCapacity?: number;
  }) {
    this.factory = options.factory;
    this.resetFn = options.reset ?? (() => {});
    this.maxCapacity = Math.max(1, options.maxCapacity ?? 128);
    const initialSize = Math.min(this.maxCapacity, Math.max(0, options.initialSize ?? 0));

    for (let i = 0; i < initialSize; i++) {
      this.pool.push(this.factory());
      this.createdCount += 1;
    }
  }

  public acquire(): T {
    const existing = this.pool.pop();
    if (existing !== undefined) {
      this.reusedCount += 1;
      return existing;
    }
    this.createdCount += 1;
    return this.factory();
  }

  public release(item: T): boolean {
    this.resetFn(item);
    this.releasedCount += 1;
    if (this.pool.length >= this.maxCapacity) {
      this.discardedCount += 1;
      return false;
    }
    this.pool.push(item);
    return true;
  }

  public getStats(): PoolStats {
    return {
      available: this.pool.length,
      maxCapacity: this.maxCapacity,
      createdCount: this.createdCount,
      reusedCount: this.reusedCount,
      releasedCount: this.releasedCount,
      discardedCount: this.discardedCount,
    };
  }

  public clear(): void {
    this.pool.length = 0;
  }
}
