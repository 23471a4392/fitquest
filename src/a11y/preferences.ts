export type UnitSystem = 'metric' | 'imperial';

export interface AccessibilityPreferences {
  reducedMotion: boolean;
  highContrast: boolean;
  largeText: boolean;
  screenReaderAlerts: boolean;
  unitSystem: UnitSystem;
}

export const DEFAULT_A11Y_PREFERENCES: AccessibilityPreferences = {
  reducedMotion: false,
  highContrast: false,
  largeText: false,
  screenReaderAlerts: true,
  unitSystem: 'metric',
};

const STORAGE_KEY = 'fitquest_a11y_preferences_v1';

export function detectSystemReducedMotion(
  win: Window | undefined = typeof window !== 'undefined' ? window : undefined
): boolean {
  if (!win || typeof win.matchMedia !== 'function') return false;
  return win.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function loadA11yPreferences(storage?: Storage): AccessibilityPreferences {
  const target = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  const systemReduced = detectSystemReducedMotion();
  if (!target) {
    return { ...DEFAULT_A11Y_PREFERENCES, reducedMotion: systemReduced };
  }

  try {
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_A11Y_PREFERENCES, reducedMotion: systemReduced };
    }
    const parsed = JSON.parse(raw) as Partial<AccessibilityPreferences>;
    return {
      reducedMotion: typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : systemReduced,
      highContrast: Boolean(parsed.highContrast),
      largeText: Boolean(parsed.largeText),
      screenReaderAlerts:
        typeof parsed.screenReaderAlerts === 'boolean'
          ? parsed.screenReaderAlerts
          : DEFAULT_A11Y_PREFERENCES.screenReaderAlerts,
      unitSystem: parsed.unitSystem === 'imperial' ? 'imperial' : 'metric',
    };
  } catch {
    return { ...DEFAULT_A11Y_PREFERENCES, reducedMotion: systemReduced };
  }
}

export function saveA11yPreferences(
  prefs: AccessibilityPreferences,
  storage?: Storage
): boolean {
  const target = storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  if (!target) return false;
  try {
    target.setItem(STORAGE_KEY, JSON.stringify(prefs));
    return true;
  } catch {
    return false;
  }
}

export function applyA11yClassesToRoot(
  prefs: AccessibilityPreferences,
  root: HTMLElement | undefined = typeof document !== 'undefined' ? document.documentElement : undefined
): void {
  if (!root) return;
  root.classList.toggle('fq-reduced-motion', prefs.reducedMotion);
  root.classList.toggle('fq-high-contrast', prefs.highContrast);
  root.classList.toggle('fq-large-text', prefs.largeText);
  root.setAttribute('data-unit-system', prefs.unitSystem);
}
