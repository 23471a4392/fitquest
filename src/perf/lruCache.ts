export interface LruCacheMetrics {
  size: number;
  maxSize: number;
  hits: number;
  misses: number;
  evictions: number;
  expirations: number;
  hitRate: number;
}

interface CacheEntry<TValue> {
  value: TValue;
  expiresAt: number | null;
}

export class LruCache<TKey, TValue> {
  private readonly store = new Map<TKey, CacheEntry<TValue>>();
  private readonly maxSize: number;
  private readonly defaultTtlMs: number | null;
  private readonly nowFn: () => number;
  private hits = 0;
  private misses = 0;
  private evictions = 0;
  private expirations = 0;

  constructor(options?: { maxSize?: number; defaultTtlMs?: number | null; now?: () => number }) {
    const size = options?.maxSize ?? 128;
    if (!Number.isInteger(size) || size < 1) {
      throw new Error('LruCache maxSize must be a positive integer');
    }
    this.maxSize = size;
    this.defaultTtlMs = options?.defaultTtlMs ?? null;
    this.nowFn = options?.now ?? (() => Date.now());
  }

  public get(key: TKey): TValue | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      this.misses += 1;
      return undefined;
    }

    if (entry.expiresAt !== null && this.nowFn() >= entry.expiresAt) {
      this.store.delete(key);
      this.expirations += 1;
      this.misses += 1;
      return undefined;
    }

    // Refresh recency by moving to end of Map iteration order
    this.store.delete(key);
    this.store.set(key, entry);
    this.hits += 1;
    return entry.value;
  }

  public has(key: TKey): boolean {
    const entry = this.store.get(key);
    if (!entry) return false;
    if (entry.expiresAt !== null && this.nowFn() >= entry.expiresAt) {
      this.store.delete(key);
      this.expirations += 1;
      return false;
    }
    return true;
  }

  public set(key: TKey, value: TValue, ttlMs?: number | null): void {
    const effectiveTtl = ttlMs === undefined ? this.defaultTtlMs : ttlMs;
    const expiresAt = effectiveTtl !== null && effectiveTtl > 0 ? this.nowFn() + effectiveTtl : null;

    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxSize) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
        this.evictions += 1;
      }
    }

    this.store.set(key, { value, expiresAt });
  }

  public delete(key: TKey): boolean {
    return this.store.delete(key);
  }

  public clear(): void {
    this.store.clear();
  }

  public pruneExpired(): number {
    const now = this.nowFn();
    let removed = 0;
    for (const [key, entry] of this.store.entries()) {
      if (entry.expiresAt !== null && now >= entry.expiresAt) {
        this.store.delete(key);
        this.expirations += 1;
        removed += 1;
      }
    }
    return removed;
  }

  public getMetrics(): LruCacheMetrics {
    const total = this.hits + this.misses;
    return {
      size: this.store.size,
      maxSize: this.maxSize,
      hits: this.hits,
      misses: this.misses,
      evictions: this.evictions,
      expirations: this.expirations,
      hitRate: total === 0 ? 0 : Math.round((this.hits / total) * 1000) / 1000,
    };
  }
}

export function memoizeWithLru<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => TResult,
  options?: {
    maxSize?: number;
    ttlMs?: number | null;
    keyBuilder?: (...args: TArgs) => string;
    now?: () => number;
  }
): ((...args: TArgs) => TResult) & { cache: LruCache<string, TResult> } {
  const cache = new LruCache<string, TResult>({
    maxSize: options?.maxSize ?? 64,
    defaultTtlMs: options?.ttlMs ?? null,
    now: options?.now,
  });
  const keyBuilder = options?.keyBuilder ?? ((...args: TArgs) => JSON.stringify(args));

  const wrapped = (...args: TArgs): TResult => {
    const key = keyBuilder(...args);
    const cached = cache.get(key);
    if (cached !== undefined || cache.has(key)) {
      return cached as TResult;
    }
    const computed = fn(...args);
    cache.set(key, computed);
    return computed;
  };

  wrapped.cache = cache;
  return wrapped;
}
