// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  evaluateSleepReadiness,
  generateSleepProtocol,
} from '../src/coaching/sleepOptimization';

describe('Personalized Sleep Optimization Engine', () => {
  it('computes bedtime, caffeine curfew, and screen-off times from wake hour', () => {
    const heavy = generateSleepProtocol(true, 6.5);
    const light = generateSleepProtocol(false, 6.5);
    expect(heavy.targetDurationHours).toBe(8.5);
    expect(light.targetDurationHours).toBe(7.5);
    expect(heavy.caffeineCurfewTime).toMatch(/^\d{2}:\d{2}$/);
    expect(heavy.screenOffTime).toBe('21:00');
  });

  it('scores optimal vs moderate vs high sleep debt accurately', () => {
    expect(evaluateSleepReadiness(8.5, 8, 0).tier).toBe('Optimal');
    expect(evaluateSleepReadiness(7.0, 8, 1).tier).toBe('Moderate Debt');
    expect(evaluateSleepReadiness(5.2, 8, 2).tier).toBe('High Debt');
  });
});
