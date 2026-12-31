import { describe, expect, it, vi } from 'vitest';
import { ObjectPool } from '../src/perf/objectPool';
import { BudgetedTaskScheduler } from '../src/perf/taskScheduler';

describe('ObjectPool & BudgetedTaskScheduler', () => {
  it('prewarms, reuses, resets, and caps pooled objects', () => {
    const pool = new ObjectPool<{ x: number; active: boolean }>({
      factory: () => ({ x: 0, active: false }),
      reset: (item) => {
        item.x = 0;
        item.active = false;
      },
      initialSize: 1,
      maxCapacity: 2,
    });

    const a = pool.acquire();
    a.x = 99;
    a.active = true;
    expect(pool.release(a)).toBe(true);
    expect(a).toEqual({ x: 0, active: false });

    const b = pool.acquire();
    expect(b).toBe(a);
    const c = pool.acquire();
    const d = pool.acquire();

    expect(pool.release(b)).toBe(true);
    expect(pool.release(c)).toBe(true);
    expect(pool.release(d)).toBe(false);

    const stats = pool.getStats();
    expect(stats.reusedCount).toBe(2);
    expect(stats.discardedCount).toBe(1);
    expect(stats.available).toBe(2);
  });

  it('executes scheduled tasks by priority and stops when frame budget expires', () => {
    let clock = 0;
    const scheduler = new BudgetedTaskScheduler(() => clock);
    const order: string[] = [];

    scheduler.enqueue(() => {
      clock += 4;
      order.push('low-1');
    }, 'low');
    const cancelledId = scheduler.enqueue(() => {
      order.push('normal-cancelled');
    }, 'normal');
    scheduler.enqueue(() => {
      clock += 4;
      order.push('high-1');
    }, 'high');
    scheduler.enqueue(() => {
      clock += 4;
      order.push('normal-1');
    }, 'normal');

    expect(scheduler.cancel(cancelledId)).toBe(true);
    expect(scheduler.cancel(999)).toBe(false);

    const run1 = scheduler.flushWithinBudget(6);
    expect(order).toEqual(['high-1', 'normal-1']);
    expect(run1.executed).toBe(2);
    expect(run1.remaining).toBe(1);

    const spy = vi.fn();
    scheduler.enqueue(spy, 'high');
    const run2 = scheduler.flushWithinBudget(10);
    expect(run2.executed).toBe(2);
    expect(order).toEqual(['high-1', 'normal-1', 'low-1']);
    expect(spy).toHaveBeenCalledTimes(1);
  });
});
