// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { calculateJackDanielsPaces } from '../src/training/runningPacingMatrix';

describe('Jack Daniels Pacing Matrix & 60s Carryover Guard', () => {
  it('never formats :60 seconds on rounding boundaries and carries over to next minute', () => {
    // Easy pace = (sec/5)*1.32; 1136 * 1.32 / 5 = 299.904 sec -> rounds to 300s (5:00 /km, NOT 4:60 /km)
    const paces = calculateJackDanielsPaces(1136);
    expect(paces.easyPaceMinKm).toBe('5:00 /km');

    for (let t = 900; t <= 2400; t += 1) {
      const p = calculateJackDanielsPaces(t);
      for (const val of Object.values(p)) {
        expect(val).not.toContain(':60');
      }
    }
  });

  it('handles non-positive and NaN 5K durations cleanly with default fallback', () => {
    const fallback = calculateJackDanielsPaces(0);
    expect(fallback.easyPaceMinKm).toBe('6:36 /km');
    expect(calculateJackDanielsPaces(Number.NaN).thresholdPaceMinKm).toBe(
      fallback.thresholdPaceMinKm
    );
  });
});
