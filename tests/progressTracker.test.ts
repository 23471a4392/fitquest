// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { computeProgressTrends, computeRollingAverage } from '../src/analytics/progressTracker';

describe('Progress Tracker & Rolling Average Analytics', () => {
  it('computes deltas, average score, best score, and total distance safely', () => {
    const trends = computeProgressTrends([
      { date: '2026-12-01', weightKg: 76, bmi: 25.1, averagePaceSecondsPerKm: 360, distanceKm: 5, score: 420 },
      { date: '2026-12-08', weightKg: 74.8, bmi: 24.7, averagePaceSecondsPerKm: 342, distanceKm: 6.5, score: 560 },
      { date: '2026-12-15', weightKg: 74.0, bmi: 24.4, averagePaceSecondsPerKm: 324, distanceKm: 8, score: 690 },
    ]);

    expect(trends.weightDeltaKg).toBe(-2);
    expect(trends.paceImprovementPct).toBe(10);
    expect(trends.totalDistanceKm).toBe(19.5);
    expect(trends.bestScore).toBe(690);
    expect(trends.scoreDelta).toBe(270);
  });

  it('handles empty input and computes rolling averages', () => {
    expect(computeProgressTrends([]).totalDistanceKm).toBe(0);
    expect(computeRollingAverage([10, 20, 30, 40], 2)).toEqual([10, 15, 25, 35]);
  });
});
