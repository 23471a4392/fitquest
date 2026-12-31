// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  buildDailyHydrationPlan,
  generateDailyHydrationSchedule,
} from '../src/coaching/hydrationScheduler';

describe('Dynamic Hydration Scheduler', () => {
  it('anchors workout slots to the requested workoutHour and sorts chronologically', () => {
    const evening = generateDailyHydrationSchedule(17, 70, 20);
    const runSlot = evening.find((s) => s.phase === 'intra_run')!;
    expect(runSlot.hour24).toBe(17);
    expect(runSlot.time).toContain('17:00');
    for (let i = 1; i < evening.length; i++) {
      expect(evening[i].hour24).toBeGreaterThanOrEqual(evening[i - 1].hour24);
    }
  });

  it('scales daily fluid volume and sodium estimate with body weight and heat', () => {
    const coolLight = buildDailyHydrationPlan(7, 55, 16);
    const hotHeavy = buildDailyHydrationPlan(7, 85, 32);
    expect(hotHeavy.totalVolumeMl).toBeGreaterThan(coolLight.totalVolumeMl);
    expect(hotHeavy.estimatedSodiumMg).toBeGreaterThan(coolLight.estimatedSodiumMg);
    expect(hotHeavy.totalVolumeLiters).toBeCloseTo(hotHeavy.totalVolumeMl / 1000, 1);
  });
});
