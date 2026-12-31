import { describe, expect, it, vi } from 'vitest';
import { LruCache, memoizeWithLru } from '../src/perf/lruCache';

describe('LruCache & Memoization Utility', () => {
  it('evicts the least recently used entry when capacity is exceeded', () => {
    const cache = new LruCache<string, number>({ maxSize: 2 });
    cache.set('a', 1);
    cache.set('b', 2);
    expect(cache.get('a')).toBe(1); // 'a' becomes most recently used
    cache.set('c', 3); // evicts 'b'

    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe(1);
    expect(cache.get('c')).toBe(3);

    const metrics = cache.getMetrics();
    expect(metrics.evictions).toBe(1);
    expect(metrics.hits).toBe(3);
    expect(metrics.misses).toBe(1);
    expect(metrics.hitRate).toBe(0.75);
  });

  it('expires entries based on TTL and supports pruneExpired', () => {
    let clock = 1000;
    const cache = new LruCache<string, string>({ maxSize: 4, defaultTtlMs: 500, now: () => clock });
    cache.set('short', 'val1', 200);
    cache.set('default', 'val2');

    clock = 1250;
    expect(cache.has('short')).toBe(false);
    expect(cache.get('default')).toBe('val2');

    clock = 1600;
    expect(cache.pruneExpired()).toBe(1);
    expect(cache.getMetrics().expirations).toBe(2);
  });

  it('memoizes expensive pure calls and rejects invalid maxSize', () => {
    const compute = vi.fn((x: number, y: number) => x * y);
    const memoized = memoizeWithLru(compute, { maxSize: 4 });

    expect(memoized(6, 7)).toBe(42);
    expect(memoized(6, 7)).toBe(42);
    expect(compute).toHaveBeenCalledTimes(1);
    expect(memoized.cache.getMetrics().hits).toBe(1);

    expect(() => new LruCache({ maxSize: 0 })).toThrow(/positive integer/i);
  });
});
