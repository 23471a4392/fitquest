import { describe, expect, it } from 'vitest';
import {
  formatDistanceByUnit,
  formatMass,
  formatNumberLocalized,
  formatPaceByUnit,
  kgToLbs,
  lbsToKg,
  metersToMiles,
} from '../src/i18n/unitFormatters';

describe('Locale & Metric/Imperial Unit Formatters', () => {
  it('converts mass and distance accurately between metric and imperial', () => {
    expect(kgToLbs(70)).toBeCloseTo(154.3, 1);
    expect(lbsToKg(154.3)).toBeCloseTo(70, 1);
    expect(metersToMiles(1609.344)).toBeCloseTo(1.0, 2);

    expect(formatMass(70, 'metric')).toBe('70.0 kg');
    expect(formatMass(70, 'imperial')).toBe('154.3 lb');
    expect(formatDistanceByUnit(850, 'metric')).toBe('850 m');
    expect(formatDistanceByUnit(5000, 'metric')).toBe('5.00 km');
    expect(formatDistanceByUnit(5000, 'imperial')).toBe('3.11 mi');
  });

  it('formats pace cleanly including 60-second rollover and handles invalid inputs', () => {
    expect(formatPaceByUnit(5.0, 'metric')).toBe('5:00/km');
    expect(formatPaceByUnit(5.0, 'imperial')).toBe('8:03/mi');
    expect(formatPaceByUnit(4.999, 'metric')).toBe('5:00/km');
    expect(formatPaceByUnit(Number.NaN, 'metric')).toBe('0:00/km');
    expect(formatNumberLocalized(12500, 'en-US')).toBe('12,500');
  });
});
