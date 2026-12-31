import { describe, expect, it } from 'vitest';
import {
  FITQUEST_THEME_PAIRS,
  computeContrastRatio,
  evaluateContrast,
  parseHexColor,
} from '../src/a11y/contrastChecker';

describe('WCAG Contrast Ratio Checker', () => {
  it('parses 3-digit and 6-digit hex colors and rejects invalid values', () => {
    expect(parseHexColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
    expect(parseHexColor('020617')).toEqual({ r: 2, g: 6, b: 23 });
    expect(parseHexColor('not-a-color')).toBeNull();
    expect(() => computeContrastRatio('#zzz', '#000')).toThrow(/invalid hex/i);
  });

  it('computes exact black/white and mid-contrast ratios accurately', () => {
    expect(computeContrastRatio('#ffffff', '#000000')).toBe(21);
    const whiteOnBlack = evaluateContrast('#ffffff', '#000000');
    expect(whiteOnBlack.grade).toBe('AAA');
    expect(whiteOnBlack.aaaNormalText).toBe(true);

    const lowContrast = evaluateContrast('#777777', '#888888');
    expect(lowContrast.grade).toBe('FAIL');
    expect(lowContrast.aaLargeText).toBe(false);
  });

  it('verifies all FitQuest dark-theme foreground/background pairs meet WCAG AA', () => {
    for (const pair of FITQUEST_THEME_PAIRS) {
      const report = evaluateContrast(pair.fg, pair.bg);
      expect(report.aaNormalText, `${pair.name} ratio=${report.ratio}`).toBe(true);
    }
  });
});
