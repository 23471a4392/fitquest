import {
  isWorkerResponse,
  type ComputeTaskType,
  type WorkerRequest,
  type WorkerResponse,
} from './workerProtocol';

export interface WorkerLike {
  postMessage(message: unknown): void;
  terminate(): void;
  onmessage: ((event: { data: unknown }) => void) | null;
  onerror: ((event: { message?: string }) => void) | null;
}

export type WorkerFallbackHandler = (request: WorkerRequest) => unknown | Promise<unknown>;

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
  timer: ReturnType<typeof setTimeout>;
}

export class FitQuestWorkerClient {
  private worker: WorkerLike | null = null;
  private readonly pending = new Map<string, PendingRequest>();
  private readonly fallback: WorkerFallbackHandler | null;
  private readonly defaultTimeoutMs: number;
  private nextId = 1;
  private disposed = false;

  constructor(options?: {
    workerFactory?: () => WorkerLike | null;
    fallback?: WorkerFallbackHandler;
    defaultTimeoutMs?: number;
  }) {
    this.fallback = options?.fallback ?? null;
    this.defaultTimeoutMs = options?.defaultTimeoutMs ?? 5000;

    if (options?.workerFactory) {
      try {
        const instance = options.workerFactory();
        if (instance) {
          this.attachWorker(instance);
        }
      } catch {
        this.worker = null;
      }
    }
  }

  public isUsingWorker(): boolean {
    return this.worker !== null && !this.disposed;
  }

  public getPendingCount(): number {
    return this.pending.size;
  }

  public async execute<TPayload, TResult>(
    type: ComputeTaskType,
    payload: TPayload,
    options?: { timeoutMs?: number }
  ): Promise<TResult> {
    if (this.disposed) {
      throw new Error('Worker client has been terminated');
    }

    const request: WorkerRequest<TPayload> = {
      id: `wq_${this.nextId++}`,
      type,
      payload,
    };

    if (!this.worker) {
      if (!this.fallback) {
        throw new Error('No worker or fallback handler configured');
      }
      return (await this.fallback(request)) as TResult;
    }

    const timeoutMs = options?.timeoutMs ?? this.defaultTimeoutMs;
    return await new Promise<TResult>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(request.id);
        reject(new Error(`Worker request ${request.id} (${type}) timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      this.pending.set(request.id, {
        resolve: (value) => resolve(value as TResult),
        reject,
        timer,
      });

      this.worker?.postMessage(request);
    });
  }

  public terminate(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const [id, entry] of this.pending.entries()) {
      clearTimeout(entry.timer);
      entry.reject(new Error(`Worker request ${id} cancelled on terminate`));
    }
    this.pending.clear();
    if (this.worker) {
      this.worker.onmessage = null;
      this.worker.onerror = null;
      this.worker.terminate();
      this.worker = null;
    }
  }

  private attachWorker(worker: WorkerLike): void {
    this.worker = worker;
    worker.onmessage = (event) => {
      if (!isWorkerResponse(event.data)) return;
      this.handleResponse(event.data);
    };
    worker.onerror = (event) => {
      const err = new Error(event.message || 'Worker runtime error');
      for (const [id, entry] of this.pending.entries()) {
        clearTimeout(entry.timer);
        entry.reject(err);
        this.pending.delete(id);
      }
    };
  }

  private handleResponse(response: WorkerResponse): void {
    const entry = this.pending.get(response.id);
    if (!entry) return;
    clearTimeout(entry.timer);
    this.pending.delete(response.id);
    if (response.ok) {
      entry.resolve(response.result);
    } else {
      entry.reject(new Error(response.error));
    }
  }
}
