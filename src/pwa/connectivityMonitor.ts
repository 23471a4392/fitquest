export interface ConnectionHint {
  effectiveType: string | null;
  saveData: boolean;
  downlinkMbps: number | null;
  rttMs: number | null;
}

export interface ConnectivitySnapshot {
  isOnline: boolean;
  lastChangedAt: number;
  offlineDurationMs: number;
  hint: ConnectionHint;
}

type ConnectivityListener = (snapshot: ConnectivitySnapshot) => void;

interface NetworkInformationLike {
  effectiveType?: string;
  saveData?: boolean;
  downlink?: number;
  rtt?: number;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

function readConnectionHint(nav: Navigator | undefined): ConnectionHint {
  const conn = (nav as (Navigator & { connection?: NetworkInformationLike }) | undefined)?.connection;
  return {
    effectiveType: conn?.effectiveType ?? null,
    saveData: Boolean(conn?.saveData),
    downlinkMbps: typeof conn?.downlink === 'number' ? conn.downlink : null,
    rttMs: typeof conn?.rtt === 'number' ? conn.rtt : null,
  };
}

export function isLowBandwidthConnection(hint: ConnectionHint): boolean {
  if (hint.saveData) return true;
  if (hint.effectiveType === 'slow-2g' || hint.effectiveType === '2g') return true;
  if (hint.downlinkMbps !== null && hint.downlinkMbps > 0 && hint.downlinkMbps < 0.7) return true;
  return false;
}

export class ConnectivityMonitor {
  private readonly targetWindow: Window | undefined;
  private readonly listeners = new Set<ConnectivityListener>();
  private readonly reconnectCallbacks = new Set<() => void | Promise<void>>();
  private readonly reconnectDebounceMs: number;
  private isOnline: boolean;
  private lastChangedAt: number;
  private offlineSince: number | null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private attached = false;

  private readonly handleOnline = (): void => {
    this.isOnline = true;
    this.lastChangedAt = Date.now();
    this.notify();
    this.scheduleReconnectSync();
  };

  private readonly handleOffline = (): void => {
    this.isOnline = false;
    const now = Date.now();
    this.lastChangedAt = now;
    this.offlineSince = now;
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    this.notify();
  };

  private readonly handleConnectionChange = (): void => {
    this.notify();
  };

  constructor(options?: { targetWindow?: Window; reconnectDebounceMs?: number }) {
    this.targetWindow = options?.targetWindow ?? (typeof window !== 'undefined' ? window : undefined);
    this.reconnectDebounceMs = options?.reconnectDebounceMs ?? 250;
    this.isOnline = this.targetWindow?.navigator ? this.targetWindow.navigator.onLine !== false : true;
    const now = Date.now();
    this.lastChangedAt = now;
    this.offlineSince = this.isOnline ? null : now;
  }

  public attach(): void {
    if (this.attached || !this.targetWindow) return;
    this.targetWindow.addEventListener('online', this.handleOnline);
    this.targetWindow.addEventListener('offline', this.handleOffline);
    const conn = (this.targetWindow.navigator as Navigator & { connection?: NetworkInformationLike })?.connection;
    conn?.addEventListener?.('change', this.handleConnectionChange);
    this.attached = true;
  }

  public detach(): void {
    if (!this.attached || !this.targetWindow) return;
    this.targetWindow.removeEventListener('online', this.handleOnline);
    this.targetWindow.removeEventListener('offline', this.handleOffline);
    const conn = (this.targetWindow.navigator as Navigator & { connection?: NetworkInformationLike })?.connection;
    conn?.removeEventListener?.('change', this.handleConnectionChange);
    if (this.debounceTimer) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    this.attached = false;
  }

  public getSnapshot(now: number = Date.now()): ConnectivitySnapshot {
    const offlineDurationMs = !this.isOnline && this.offlineSince !== null ? Math.max(0, now - this.offlineSince) : 0;
    return {
      isOnline: this.isOnline,
      lastChangedAt: this.lastChangedAt,
      offlineDurationMs,
      hint: readConnectionHint(this.targetWindow?.navigator),
    };
  }

  public subscribe(listener: ConnectivityListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public onReconnect(callback: () => void | Promise<void>): () => void {
    this.reconnectCallbacks.add(callback);
    return () => {
      this.reconnectCallbacks.delete(callback);
    };
  }

  private scheduleReconnectSync(): void {
    if (this.debounceTimer) clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.debounceTimer = null;
      this.offlineSince = null;
      for (const cb of this.reconnectCallbacks) {
        void Promise.resolve(cb()).catch(() => {
          // Swallow callback errors so one failing sync listener doesn't block others
        });
      }
    }, this.reconnectDebounceMs);
  }

  private notify(): void {
    const snapshot = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}

export const connectivityMonitor = new ConnectivityMonitor();
