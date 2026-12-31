import { handleWorkerRequest } from './computeHandlers';
import type { WorkerRequest } from './workerProtocol';

interface WorkerScopeLike {
  onmessage: ((event: { data: unknown }) => void) | null;
  postMessage: (message: unknown) => void;
}

const workerScope = globalThis as unknown as WorkerScopeLike;

if (typeof workerScope.postMessage === 'function') {
  workerScope.onmessage = (event: { data: unknown }) => {
    const payload = event.data as WorkerRequest | null;
    if (!payload || typeof payload !== 'object' || typeof payload.id !== 'string') return;
    const response = handleWorkerRequest(payload);
    workerScope.postMessage(response);
  };
}
