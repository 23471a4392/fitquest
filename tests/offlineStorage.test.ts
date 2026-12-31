import { describe, expect, it, vi } from 'vitest';
import { MemoryQueueAdapter, OfflineSyncQueue } from '../src/pwa/offlineStorage';

describe('OfflineSyncQueue & Conflict Guard', () => {
  it('enqueues items idempotently and updates duplicate keys in place', async () => {
    const queue = new OfflineSyncQueue(new MemoryQueueAdapter());
    const first = await queue.enqueue('run-summary', { score: 1200 }, { idempotencyKey: 'run-42', now: 100 });
    const second = await queue.enqueue('run-summary', { score: 1450 }, { idempotencyKey: 'run-42', now: 200 });

    expect(second.id).toBe(first.id);
    expect(second.updatedAt).toBe(200);
    expect(second.payload).toEqual({ score: 1450 });

    const all = await queue.list();
    expect(all).toHaveLength(1);
  });

  it('evicts oldest entry when maxQueueSize is reached', async () => {
    const queue = new OfflineSyncQueue(new MemoryQueueAdapter(), { maxQueueSize: 2 });
    await queue.enqueue('meal-log', { food: 'oats' }, { now: 1 });
    await queue.enqueue('meal-log', { food: 'banana' }, { now: 2 });
    await queue.enqueue('meal-log', { food: 'whey' }, { now: 3 });

    const all = await queue.list();
    expect(all).toHaveLength(2);
    expect((all[0].payload as { food: string }).food).toBe('banana');
    expect((all[1].payload as { food: string }).food).toBe('whey');
  });

  it('tracks retry attempts, skips exhausted items, and reports accurate stats', async () => {
    const queue = new OfflineSyncQueue(new MemoryQueueAdapter(), { defaultMaxAttempts: 2 });
    await queue.enqueue('run-summary', { id: 'ok' }, { now: 1 });
    await queue.enqueue('profile-patch', { id: 'bad' }, { now: 2 });

    const handler = vi.fn(async (item: { payload: unknown }) => {
      if ((item.payload as { id: string }).id === 'bad') {
        throw new Error('500 server error');
      }
    });

    const pass1 = await queue.flush(handler, 10);
    expect(pass1).toEqual({ synced: 1, failed: 1, skippedExhausted: 0 });

    const pass2 = await queue.flush(handler, 20);
    expect(pass2).toEqual({ synced: 0, failed: 1, skippedExhausted: 0 });

    const pass3 = await queue.flush(handler, 30);
    expect(pass3).toEqual({ synced: 0, failed: 0, skippedExhausted: 1 });

    const stats = await queue.getStats();
    expect(stats.pendingCount).toBe(0);
    expect(stats.exhaustedCount).toBe(1);
    expect(stats.byKind['profile-patch']).toBe(1);
    expect(stats.byKind['run-summary']).toBe(0);
  });
});
