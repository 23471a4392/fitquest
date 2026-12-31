import { describe, expect, it } from 'vitest';
import {
  DEFAULT_A11Y_PREFERENCES,
  applyA11yClassesToRoot,
  loadA11yPreferences,
  saveA11yPreferences,
} from '../src/a11y/preferences';
import { installMockLocalStorage } from './mockStorage';

describe('Accessibility Preferences & Root Class Applier', () => {
  it('saves, loads, sanitizes corrupt JSON, and applies root CSS flags', () => {
    installMockLocalStorage();
    const storage = globalThis.localStorage;
    expect(loadA11yPreferences(storage)).toEqual(DEFAULT_A11Y_PREFERENCES);

    const updated = {
      reducedMotion: true,
      highContrast: true,
      largeText: true,
      screenReaderAlerts: false,
      unitSystem: 'imperial' as const,
    };
    expect(saveA11yPreferences(updated, storage)).toBe(true);
    expect(loadA11yPreferences(storage)).toEqual(updated);

    const root = document.createElement('html');
    applyA11yClassesToRoot(updated, root);
    expect(root.classList.contains('fq-reduced-motion')).toBe(true);
    expect(root.classList.contains('fq-high-contrast')).toBe(true);
    expect(root.classList.contains('fq-large-text')).toBe(true);
    expect(root.getAttribute('data-unit-system')).toBe('imperial');

    storage.setItem('fitquest_a11y_preferences_v1', '{broken-json');
    expect(loadA11yPreferences(storage)).toEqual(DEFAULT_A11Y_PREFERENCES);
  });
});
