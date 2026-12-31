import { describe, expect, it } from 'vitest';
import { FrameBudgetMonitor, QUALITY_PRESETS } from '../src/perf/frameBudgetMonitor';

describe('FrameBudgetMonitor & Adaptive Quality Governor', () => {
  it('computes average FPS, p95 frame time, and dropped frame rate', () => {
    const monitor = new FrameBudgetMonitor({ maxSamples: 10, targetFps: 60 });
    for (let i = 0; i < 8; i++) monitor.recordFrame(16.6);
    monitor.recordFrame(32);
    const snap = monitor.recordFrame(34);

    expect(snap.sampleCount).toBe(10);
    expect(snap.droppedFrameRate).toBeCloseTo(0.2, 2);
    expect(snap.p95FrameMs).toBeGreaterThanOrEqual(32);
    expect(snap.averageFps).toBeGreaterThan(40);
    expect(snap.averageFps).toBeLessThanOrEqual(60);
  });

  it('steps quality tier down under sustained frame drops and recovers when smooth', () => {
    const monitor = new FrameBudgetMonitor({ maxSamples: 12, targetFps: 60 });
    for (let i = 0; i < 20; i++) monitor.recordFrame(36);
    expect(monitor.getSnapshot().qualityTier).toBe('medium');
    expect(monitor.getQualityPreset()).toEqual(QUALITY_PRESETS.medium);

    for (let i = 0; i < 12; i++) monitor.recordFrame(38);
    expect(monitor.getSnapshot().qualityTier).toBe('low');

    for (let i = 0; i < 35; i++) monitor.recordFrame(14);
    expect(monitor.getSnapshot().qualityTier).toBe('medium');

    for (let i = 0; i < 25; i++) monitor.recordFrame(14);
    expect(monitor.getSnapshot().qualityTier).toBe('high');

    monitor.reset();
    expect(monitor.getSnapshot().sampleCount).toBe(0);
    expect(monitor.getSnapshot().qualityTier).toBe('high');
  });
});
