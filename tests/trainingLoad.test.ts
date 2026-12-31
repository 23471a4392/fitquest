// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  computeMonotonyAndStrain,
  evaluateACWR,
  evaluateEWMAACWR,
} from '../src/training/trainingLoad';

describe('Training Load ACWR, EWMA & Monotony Analyzer', () => {
  it('evaluates standard ACWR risk tiers and guards negative/NaN inputs', () => {
    expect(evaluateACWR(30, 30).injuryRiskStatus).toBe('Safe Sweet Spot');
    expect(evaluateACWR(50, 30).injuryRiskStatus).toBe('High Danger Zone');
    expect(evaluateACWR(15, 30).injuryRiskStatus).toBe('Under-training');
    expect(evaluateACWR(Number.NaN, -5).acwrRatio).toBe(1);
  });

  it('flags spikes with EWMA ACWR and high monotony for flat repetitive loads', () => {
    const baseline = new Array(21).fill(5);
    const spiked = [...baseline, 14, 15, 16, 15, 14, 16, 15];
    expect(evaluateEWMAACWR(spiked).acwrRatio).toBeGreaterThan(1.3);

    const flat = computeMonotonyAndStrain([400, 400, 400, 400, 400, 400, 400]);
    const varied = computeMonotonyAndStrain([800, 0, 500, 300, 900, 0, 300]);
    expect(flat.riskTier).toBe('High');
    expect(varied.monotony).toBeLessThan(flat.monotony);
  });
});
