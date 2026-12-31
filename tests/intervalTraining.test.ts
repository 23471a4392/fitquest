// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  buildPyramidIntervals,
  computeIntervalSessionSummary,
  getIntervalDetails,
} from '../src/training/intervalTraining';

describe('Interval Training Protocols & Session Builder', () => {
  it('returns protocol defaults and new threshold/hill sessions cleanly', () => {
    expect(getIntervalDetails('unknown_key').protocolName).toContain('Norwegian 4x4');
    expect(getIntervalDetails('threshold_cruise_miles').totalIntervals).toBe(4);
    expect(getIntervalDetails('hill_power_repeats').targetCadenceSpm).toBe(186);
  });

  it('calculates total work, rest between reps, and session totals accurately', () => {
    const summary = computeIntervalSessionSummary('norwegian_4x4', 10, 5);
    expect(summary.totalWorkMinutes).toBe(16);
    expect(summary.totalRestMinutes).toBe(9);
    expect(summary.totalSessionMinutes).toBe(40);
    expect(summary.workToRestRatio).toBeCloseTo(1.78, 2);
  });

  it('builds symmetric ascending/descending pyramid intervals', () => {
    const pyramid = buildPyramidIntervals(3, 1);
    expect(pyramid.map((s) => s.workMinutes)).toEqual([1, 2, 3, 2, 1]);
    expect(pyramid[pyramid.length - 1].restMinutes).toBe(0);
  });
});
