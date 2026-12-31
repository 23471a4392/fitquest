// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  computeDailyRecoveryScore,
  computeWeeklyReadinessTrend,
} from '../src/training/recoveryAdvisor';

describe('Recovery Readiness Score & Trend Advisor', () => {
  it('penalizes elevated resting HR more strongly than lower RHR and clamps scores', () => {
    const elevated = computeDailyRecoveryScore(8, 8, 8, 3, 1.0);
    const lower = computeDailyRecoveryScore(8, 8, -4, 3, 1.0);
    expect(lower.factors.hrvScore).toBeGreaterThan(elevated.factors.hrvScore);
    expect(lower.score).toBeLessThanOrEqual(100);
    expect(lower.score).toBeGreaterThanOrEqual(0);
  });

  it('produces actionable warnings and detects improving vs declining weekly trends', () => {
    const fatigued = computeDailyRecoveryScore(5, 4, 7, 8, 1.5);
    expect(fatigued.readinessState).toBe('Full Rest Required');
    expect(fatigued.recommendations.length).toBeGreaterThanOrEqual(3);

    expect(computeWeeklyReadinessTrend([60, 65, 72, 80]).direction).toBe('improving');
    expect(computeWeeklyReadinessTrend([88, 80, 74, 66]).direction).toBe('declining');
  });
});
