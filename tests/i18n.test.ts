import { describe, expect, it } from 'vitest';
import { SUPPORTED_LOCALES, createTranslator, resolveLocale, translate } from '../src/i18n/translator';
import { TRANSLATION_DICTIONARIES } from '../src/i18n/dictionaries';

describe('FitQuest Lightweight i18n Engine (EN / TE / HI)', () => {
  it('resolves browser locales with safe English fallback', () => {
    expect(resolveLocale('te-IN')).toBe('te');
    expect(resolveLocale('hi-IN')).toBe('hi');
    expect(resolveLocale('en-US')).toBe('en');
    expect(resolveLocale('fr-FR')).toBe('en');
    expect(resolveLocale(undefined)).toBe('en');
    expect(SUPPORTED_LOCALES).toHaveLength(3);
  });

  it('keeps dictionary key parity across English, Telugu, and Hindi', () => {
    const enKeys = Object.keys(TRANSLATION_DICTIONARIES.en).sort();
    expect(Object.keys(TRANSLATION_DICTIONARIES.te).sort()).toEqual(enKeys);
    expect(Object.keys(TRANSLATION_DICTIONARIES.hi).sort()).toEqual(enKeys);
  });

  it('interpolates parameters cleanly and leaves unknown tokens intact', () => {
    const tTe = createTranslator('te');
    expect(tTe('startRun')).toBe('పరుగు ప్రారంభించండి');
    expect(tTe('streakCount', { count: 7 })).toBe('7 ఆరోగ్య స్ట్రీక్');
    expect(translate('hi', 'streakCount', { count: 4 })).toBe('4 स्वस्थ स्ट्रीक');
    expect(translate('en', 'streakCount', {})).toBe('{count} healthy streak');
  });
});
