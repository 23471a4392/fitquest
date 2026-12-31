// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  calculateHeartRateZones,
  computeTimeInZones,
  estimateMaxHeartRate,
  getZoneForHeartRate,
} from '../src/training/heartRateZones';

describe('Heart Rate Zones & Time-in-Zone Analytics', () => {
  it('estimates max HR across Tanaka, Fox, and Gellish formulas and guards invalid resting HR', () => {
    expect(estimateMaxHeartRate(30, 'fox')).toBe(190);
    expect(estimateMaxHeartRate(30, 'tanaka')).toBe(187);
    expect(estimateMaxHeartRate(30, 'gellish')).toBe(186);

    const guarded = calculateHeartRateZones(180, 210, 'karvonen');
    expect(guarded[0].minBpm).toBeLessThan(guarded[4].maxBpm);
  });

  it('classifies live BPM readings and computes accurate time-in-zone distribution', () => {
    const zones = calculateHeartRateZones(190, 50, 'karvonen');
    expect(getZoneForHeartRate(145, zones)?.zone).toBe(2);
    expect(getZoneForHeartRate(210, zones)?.zone).toBe(5);

    const dist = computeTimeInZones([140, 145, 145, 175], zones, 60);
    expect(dist.find((d) => d.zone === 2)?.minutes).toBe(3);
    expect(dist.find((d) => d.zone === 2)?.percent).toBe(75);
  });
});
