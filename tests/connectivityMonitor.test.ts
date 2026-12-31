import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConnectivityMonitor, isLowBandwidthConnection } from '../src/pwa/connectivityMonitor';

describe('ConnectivityMonitor & Bandwidth Hints', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('tracks offline transitions and triggers debounced reconnect callbacks', async () => {
    vi.useFakeTimers();
    const monitor = new ConnectivityMonitor({ targetWindow: window, reconnectDebounceMs: 200 });
    const onReconnect = vi.fn();
    const onReconnectReject = vi.fn().mockRejectedValue(new Error('network blip'));
    const seen: boolean[] = [];

    const unsub = monitor.subscribe((snap) => seen.push(snap.isOnline));
    const unsubCb1 = monitor.onReconnect(onReconnectReject);
    const unsubCb2 = monitor.onReconnect(onReconnect);

    monitor.attach();
    window.dispatchEvent(new Event('offline'));
    expect(monitor.getSnapshot().isOnline).toBe(false);

    vi.advanceTimersByTime(500);
    expect(monitor.getSnapshot().offlineDurationMs).toBeGreaterThanOrEqual(500);

    window.dispatchEvent(new Event('online'));
    expect(onReconnect).not.toHaveBeenCalled();

    vi.advanceTimersByTime(200);
    await Promise.resolve();
    expect(onReconnectReject).toHaveBeenCalledTimes(1);
    expect(onReconnect).toHaveBeenCalledTimes(1);
    expect(seen).toEqual([true, false, true]);

    unsub();
    unsubCb1();
    unsubCb2();
    monitor.detach();
  });

  it('identifies low-bandwidth and save-data network conditions', () => {
    expect(isLowBandwidthConnection({ effectiveType: '2g', saveData: false, downlinkMbps: 1.5, rttMs: 300 })).toBe(true);
    expect(isLowBandwidthConnection({ effectiveType: '4g', saveData: true, downlinkMbps: 10, rttMs: 40 })).toBe(true);
    expect(isLowBandwidthConnection({ effectiveType: '3g', saveData: false, downlinkMbps: 0.4, rttMs: 180 })).toBe(true);
    expect(isLowBandwidthConnection({ effectiveType: '4g', saveData: false, downlinkMbps: 12, rttMs: 35 })).toBe(false);
  });
});
