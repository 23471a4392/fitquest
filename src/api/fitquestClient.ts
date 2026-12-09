import type { LeaderboardEntry, PlayerProfile } from '../types/game';
import { safeParseJson } from '../security/sanitizer';

const OFFLINE_QUEUE_KEY = 'fitquest_offline_sync_queue_v1';

export interface QueuedSyncItem {
  id: string;
  endpoint: '/api/leaderboard' | '/api/runs';
  method: 'POST';
  payload: Record<string, unknown>;
  queuedAt: string;
  attempts: number;
}

export interface FitQuestClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetchFn?: typeof fetch;
}

export interface ApiHealthStatus {
  status: string;
  service: string;
  version: string;
  uptimeSeconds: number;
}

function readQueue(): QueuedSyncItem[] {
  try {
    if (typeof localStorage === 'undefined') return [];
    const parsed = safeParseJson<unknown>(localStorage.getItem(OFFLINE_QUEUE_KEY), []);
    return Array.isArray(parsed) ? (parsed as QueuedSyncItem[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: QueuedSyncItem[]): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items.slice(0, 100)));
  } catch {
    // Ignore storage unavailability
  }
}

export class FitQuestApiClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchFn: typeof fetch;

  constructor(options: FitQuestClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? 'http://127.0.0.1:8787').replace(/\/+$/, '');
    this.timeoutMs = options.timeoutMs ?? 2500;
    this.fetchFn = options.fetchFn ?? globalThis.fetch.bind(globalThis);
  }

  private async requestJson<T>(
    path: string,
    init: RequestInit = {},
    retries = 1
  ): Promise<{ ok: true; data: T } | { ok: false; status: number; transient: boolean; error: string }> {
    let lastError = 'Network unavailable';
    let lastStatus = 0;

    for (let attempt = 0; attempt <= retries; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.timeoutMs);

      try {
        const response = await this.fetchFn(`${this.baseUrl}${path}`, {
          ...init,
          headers: {
            'Content-Type': 'application/json',
            'X-FitQuest-Client': 'web-2.0.0',
            ...(init.headers || {}),
          },
          signal: controller.signal,
        });
        clearTimeout(timer);
        lastStatus = response.status;

        if (response.ok) {
          const data = (await response.json()) as T;
          return { ok: true, data };
        }

        const transient = response.status >= 500 || response.status === 429;
        const bodyText = await response.text().catch(() => '');
        lastError = bodyText || `HTTP ${response.status}`;

        if (!transient || attempt === retries) {
          return { ok: false, status: response.status, transient, error: lastError };
        }
      } catch (err) {
        clearTimeout(timer);
        lastError = err instanceof Error ? err.message : 'Request aborted';
        if (attempt === retries) {
          return { ok: false, status: lastStatus, transient: true, error: lastError };
        }
      }

      await new Promise((r) => setTimeout(r, 30 * (attempt + 1)));
    }

    return { ok: false, status: lastStatus, transient: true, error: lastError };
  }

  public async checkHealth(): Promise<ApiHealthStatus | null> {
    const res = await this.requestJson<ApiHealthStatus>('/api/health', { method: 'GET' }, 0);
    return res.ok ? res.data : null;
  }

  public async fetchRemoteLeaderboard(grade?: string, limit = 50): Promise<LeaderboardEntry[] | null> {
    const query = new URLSearchParams({ limit: String(limit) });
    if (grade && grade !== 'all') query.set('grade', grade);
    const res = await this.requestJson<{ items: LeaderboardEntry[] }>(
      `/api/leaderboard?${query.toString()}`,
      { method: 'GET' },
      0
    );
    return res.ok ? res.data.items : null;
  }

  public async submitLeaderboardScore(entry: LeaderboardEntry): Promise<{ synced: boolean; queued: boolean }> {
    const payload: Record<string, unknown> = { ...entry };
    const res = await this.requestJson<{ item: LeaderboardEntry }>(
      '/api/leaderboard',
      { method: 'POST', body: JSON.stringify(payload) },
      1
    );

    if (res.ok) {
      return { synced: true, queued: false };
    }
    if (res.transient) {
      this.enqueueSync('/api/leaderboard', payload);
      return { synced: false, queued: true };
    }
    return { synced: false, queued: false };
  }

  public async syncProfile(profileId: string, profile: PlayerProfile): Promise<boolean> {
    const res = await this.requestJson<{ profile: PlayerProfile }>(
      `/api/profiles/${encodeURIComponent(profileId)}`,
      { method: 'PUT', body: JSON.stringify(profile) },
      1
    );
    return res.ok;
  }

  public enqueueSync(endpoint: '/api/leaderboard' | '/api/runs', payload: Record<string, unknown>): QueuedSyncItem[] {
    const queue = readQueue();
    const item: QueuedSyncItem = {
      id: String(payload.id || `sync_${Date.now()}_${queue.length}`),
      endpoint,
      method: 'POST',
      payload,
      queuedAt: new Date().toISOString(),
      attempts: 1,
    };
    const next = [...queue.filter((q) => q.id !== item.id), item];
    writeQueue(next);
    return next;
  }

  public getOfflineQueueCount(): number {
    return readQueue().length;
  }

  public async flushOfflineQueue(): Promise<{ flushed: number; remaining: number }> {
    const queue = readQueue();
    if (queue.length === 0) return { flushed: 0, remaining: 0 };

    const remaining: QueuedSyncItem[] = [];
    let flushed = 0;

    for (const item of queue) {
      const res = await this.requestJson(
        item.endpoint,
        { method: item.method, body: JSON.stringify(item.payload) },
        0
      );
      if (res.ok) {
        flushed++;
      } else if (res.transient && item.attempts < 5) {
        remaining.push({ ...item, attempts: item.attempts + 1 });
      }
    }

    writeQueue(remaining);
    return { flushed, remaining: remaining.length };
  }
}
