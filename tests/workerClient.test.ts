import { afterEach, describe, expect, it, vi } from 'vitest';
import { FitQuestWorkerClient, type WorkerLike } from '../src/workers/workerClient';
import type { WorkerRequest } from '../src/workers/workerProtocol';

function createMockWorker(onPost: (req: WorkerRequest, worker: WorkerLike) => void): WorkerLike {
  const worker: WorkerLike = {
    onmessage: null,
    onerror: null,
    postMessage(msg: unknown) {
      onPost(msg as WorkerRequest, worker);
    },
    terminate: vi.fn(),
  };
  return worker;
}

describe('FitQuestWorkerClient RPC Dispatcher', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('dispatches requests to worker and resolves matching responses', async () => {
    const worker = createMockWorker((req, w) => {
      w.onmessage?.({
        data: { id: req.id, ok: true, result: { value: 42 }, durationMs: 2 },
      });
    });

    const client = new FitQuestWorkerClient({ workerFactory: () => worker });
    expect(client.isUsingWorker()).toBe(true);

    const res = await client.execute<{ n: number }, { value: number }>('pace-std', { n: 1 });
    expect(res).toEqual({ value: 42 });
    expect(client.getPendingCount()).toBe(0);

    client.terminate();
    expect(worker.terminate).toHaveBeenCalledTimes(1);
    await expect(client.execute('pace-std', {})).rejects.toThrow(/terminated/i);
  });

  it('falls back to main-thread handler when worker is unavailable', async () => {
    const fallback = vi.fn(async (req: WorkerRequest) => ({ echoed: req.type }));
    const client = new FitQuestWorkerClient({
      workerFactory: () => {
        throw new Error('CSP blocked worker');
      },
      fallback,
    });

    expect(client.isUsingWorker()).toBe(false);
    const res = await client.execute('biometrics', { weightKg: 70 });
    expect(res).toEqual({ echoed: 'biometrics' });
    expect(fallback).toHaveBeenCalledTimes(1);
  });

  it('rejects requests on timeout and worker error responses', async () => {
    vi.useFakeTimers();
    const silentWorker = createMockWorker((req, w) => {
      if (req.type === 'percentile-rank') {
        w.onmessage?.({
          data: { id: req.id, ok: false, error: 'Bad payload', durationMs: 1 },
        });
      }
    });

    const client = new FitQuestWorkerClient({ workerFactory: () => silentWorker, defaultTimeoutMs: 150 });
    await expect(client.execute('percentile-rank', {})).rejects.toThrow('Bad payload');

    const timeoutPromise = client.execute('biometrics', {});
    vi.advanceTimersByTime(150);
    await expect(timeoutPromise).rejects.toThrow(/timed out/i);
    expect(client.getPendingCount()).toBe(0);
  });
});
