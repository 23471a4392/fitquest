export type TaskPriority = 'high' | 'normal' | 'low';

interface ScheduledTask {
  id: number;
  priority: TaskPriority;
  run: () => void;
}

const PRIORITY_ORDER: Record<TaskPriority, number> = {
  high: 0,
  normal: 1,
  low: 2,
};

export class BudgetedTaskScheduler {
  private readonly queue: ScheduledTask[] = [];
  private readonly nowFn: () => number;
  private nextId = 1;

  constructor(nowFn?: () => number) {
    this.nowFn = nowFn ?? (() => (typeof performance !== 'undefined' ? performance.now() : Date.now()));
  }

  public enqueue(run: () => void, priority: TaskPriority = 'normal'): number {
    const task: ScheduledTask = { id: this.nextId++, priority, run };
    const insertIdx = this.queue.findIndex(
      (existing) => PRIORITY_ORDER[existing.priority] > PRIORITY_ORDER[priority]
    );
    if (insertIdx === -1) {
      this.queue.push(task);
    } else {
      this.queue.splice(insertIdx, 0, task);
    }
    return task.id;
  }

  public cancel(taskId: number): boolean {
    const idx = this.queue.findIndex((t) => t.id === taskId);
    if (idx === -1) return false;
    this.queue.splice(idx, 1);
    return true;
  }

  public getPendingCount(): number {
    return this.queue.length;
  }

  public flushWithinBudget(budgetMs = 6): { executed: number; remaining: number; elapsedMs: number } {
    const started = this.nowFn();
    let executed = 0;

    while (this.queue.length > 0) {
      const next = this.queue.shift();
      if (!next) break;
      next.run();
      executed += 1;

      if (this.nowFn() - started >= budgetMs) {
        break;
      }
    }

    return {
      executed,
      remaining: this.queue.length,
      elapsedMs: Math.max(0, Math.round((this.nowFn() - started) * 100) / 100),
    };
  }

  public clear(): void {
    this.queue.length = 0;
  }
}
