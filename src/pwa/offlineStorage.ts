export type OfflineRecordKind = 'run-summary' | 'meal-log' | 'profile-patch' | 'challenge-claim';

export interface OfflineQueueItem<TPayload = unknown> {
  id: string;
  idempotencyKey: string;
  kind: OfflineRecordKind;
  payload: TPayload;
  createdAt: number;
  updatedAt: number;
  attempts: number;
  maxAttempts: number;
  lastError: string | null;
}

export interface OfflineQueueAdapter {
  getAll(): Promise<OfflineQueueItem[]>;
  put(item: OfflineQueueItem): Promise<void>;
  delete(id: string): Promise<void>;
  clear(): Promise<void>;
}

export interface OfflineQueueStats {
  pendingCount: number;
  exhaustedCount: number;
  byKind: Record<OfflineRecordKind, number>;
}

export class MemoryQueueAdapter implements OfflineQueueAdapter {
  private readonly items = new Map<string, OfflineQueueItem>();

  public async getAll(): Promise<OfflineQueueItem[]> {
    return [...this.items.values()].sort((a, b) => a.createdAt - b.createdAt);
  }

  public async put(item: OfflineQueueItem): Promise<void> {
    this.items.set(item.id, { ...item });
  }

  public async delete(id: string): Promise<void> {
    this.items.delete(id);
  }

  public async clear(): Promise<void> {
    this.items.clear();
  }
}

export class IndexedDbQueueAdapter implements OfflineQueueAdapter {
  private readonly dbName: string;
  private readonly storeName: string;
  private readonly version: number;

  constructor(dbName = 'fitquest-offline-db', storeName = 'sync-queue', version = 1) {
    this.dbName = dbName;
    this.storeName = storeName;
    this.version = version;
  }

  private openDb(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is unavailable in this environment'));
        return;
      }
      const req = indexedDB.open(this.dbName, this.version);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
    });
  }

  public async getAll(): Promise<OfflineQueueItem[]> {
    const db = await this.openDb();
    try {
      return await new Promise<OfflineQueueItem[]>((resolve, reject) => {
        const tx = db.transaction(this.storeName, 'readonly');
        const store = tx.objectStore(this.storeName);
        const req = store.getAll();
        req.onsuccess = () => {
          const rows = (req.result as OfflineQueueItem[]) ?? [];
          resolve(rows.sort((a, b) => a.createdAt - b.createdAt));
        };
        req.onerror = () => reject(req.error ?? new Error('Failed to read queue'));
      });
    } finally {
      db.close();
    }
  }

  public async put(item: OfflineQueueItem): Promise<void> {
    const db = await this.openDb();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(this.storeName, 'readwrite');
        const store = tx.objectStore(this.storeName);
        const req = store.put(item);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error ?? new Error('Failed to persist queue item'));
      });
    } finally {
      db.close();
    }
  }

  public async delete(id: string): Promise<void> {
    const db = await this.openDb();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(this.storeName, 'readwrite');
        const store = tx.objectStore(this.storeName);
        const req = store.delete(id);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error ?? new Error('Failed to delete queue item'));
      });
    } finally {
      db.close();
    }
  }

  public async clear(): Promise<void> {
    const db = await this.openDb();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(this.storeName, 'readwrite');
        const store = tx.objectStore(this.storeName);
        const req = store.clear();
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error ?? new Error('Failed to clear queue'));
      });
    } finally {
      db.close();
    }
  }
}

export class OfflineSyncQueue {
  private readonly adapter: OfflineQueueAdapter;
  private readonly maxQueueSize: number;
  private readonly defaultMaxAttempts: number;
  private seq = 0;

  constructor(
    adapter?: OfflineQueueAdapter,
    options?: { maxQueueSize?: number; defaultMaxAttempts?: number }
  ) {
    this.adapter =
      adapter ?? (typeof indexedDB !== 'undefined' ? new IndexedDbQueueAdapter() : new MemoryQueueAdapter());
    this.maxQueueSize = options?.maxQueueSize ?? 250;
    this.defaultMaxAttempts = options?.defaultMaxAttempts ?? 5;
  }

  public async enqueue<TPayload>(
    kind: OfflineRecordKind,
    payload: TPayload,
    options?: { idempotencyKey?: string; now?: number; maxAttempts?: number }
  ): Promise<OfflineQueueItem<TPayload>> {
    const now = options?.now ?? Date.now();
    const idempotencyKey = options?.idempotencyKey ?? `${kind}:${now}:${++this.seq}`;
    const existingItems = await this.adapter.getAll();

    // Idempotent conflict guard: update payload in-place if key already queued
    const existing = existingItems.find((item) => item.idempotencyKey === idempotencyKey);
    if (existing) {
      const updated: OfflineQueueItem<TPayload> = {
        ...existing,
        payload,
        updatedAt: now,
      };
      await this.adapter.put(updated);
      return updated;
    }

    // Evict oldest item if queue reaches max capacity
    if (existingItems.length >= this.maxQueueSize) {
      const oldest = existingItems[0];
      if (oldest) {
        await this.adapter.delete(oldest.id);
      }
    }

    const item: OfflineQueueItem<TPayload> = {
      id: `oq_${now}_${++this.seq}`,
      idempotencyKey,
      kind,
      payload,
      createdAt: now,
      updatedAt: now,
      attempts: 0,
      maxAttempts: options?.maxAttempts ?? this.defaultMaxAttempts,
      lastError: null,
    };

    await this.adapter.put(item);
    return item;
  }

  public async list(): Promise<OfflineQueueItem[]> {
    return this.adapter.getAll();
  }

  public async getStats(): Promise<OfflineQueueStats> {
    const items = await this.adapter.getAll();
    const byKind: Record<OfflineRecordKind, number> = {
      'run-summary': 0,
      'meal-log': 0,
      'profile-patch': 0,
      'challenge-claim': 0,
    };
    let exhaustedCount = 0;

    for (const item of items) {
      byKind[item.kind] += 1;
      if (item.attempts >= item.maxAttempts) {
        exhaustedCount += 1;
      }
    }

    return {
      pendingCount: items.length - exhaustedCount,
      exhaustedCount,
      byKind,
    };
  }

  public async flush(
    handler: (item: OfflineQueueItem) => Promise<void>,
    now: number = Date.now()
  ): Promise<{ synced: number; failed: number; skippedExhausted: number }> {
    const items = await this.adapter.getAll();
    let synced = 0;
    let failed = 0;
    let skippedExhausted = 0;

    for (const item of items) {
      if (item.attempts >= item.maxAttempts) {
        skippedExhausted += 1;
        continue;
      }

      try {
        await handler(item);
        await this.adapter.delete(item.id);
        synced += 1;
      } catch (err) {
        failed += 1;
        const message = err instanceof Error ? err.message : 'Sync failed';
        await this.adapter.put({
          ...item,
          attempts: item.attempts + 1,
          updatedAt: now,
          lastError: message,
        });
      }
    }

    return { synced, failed, skippedExhausted };
  }

  public async clear(): Promise<void> {
    await this.adapter.clear();
  }
}
