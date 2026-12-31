// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { analyzeRunningSplits, formatPaceMinSec } from '../src/analytics/paceAnalysis';

describe('Running Split & Pacing Consistency Analysis', () => {
  it('detects negative vs positive splits and computes fastest/slowest/consistency', () => {
    const neg = analyzeRunningSplits([315, 310, 302, 295]);
    expect(neg.isNegativeSplit).toBe(true);
    expect(neg.pacingGrade).toBe('Masterful (Negative Split)');
    expect(neg.fastestSplitSec).toBe(295);
    expect(neg.slowestSplitSec).toBe(315);
    expect(neg.consistencyPct).toBeGreaterThan(90);

    const pos = analyzeRunningSplits([280, 285, 310, 330]);
    expect(pos.pacingGrade).toBe('Positive Split (Started Too Fast)');
    expect(pos.splitDeltaSec).toBeGreaterThan(0);
  });

  it('guards empty/invalid splits and formats pace strings', () => {
    expect(analyzeRunningSplits([0, -10, Number.NaN]).averagePaceSec).toBe(300);
    expect(formatPaceMinSec(305)).toBe('5:05/km');
    expect(formatPaceMinSec(240)).toBe('4:00/km');
  });
});
