import {
  TRANSLATION_DICTIONARIES,
  type SupportedLocale,
  type TranslationDictionary,
} from './dictionaries';

export type TranslationKey = keyof TranslationDictionary;

export function resolveLocale(rawLocale: string | undefined | null): SupportedLocale {
  if (!rawLocale) return 'en';
  const normalized = rawLocale.trim().toLowerCase().slice(0, 2);
  if (normalized === 'te') return 'te';
  if (normalized === 'hi') return 'hi';
  return 'en';
}

export function translate(
  locale: SupportedLocale,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  const dict = TRANSLATION_DICTIONARIES[locale] ?? TRANSLATION_DICTIONARIES.en;
  const template = dict[key] ?? TRANSLATION_DICTIONARIES.en[key];
  if (!params) return template;

  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, token: string) => {
    return Object.prototype.hasOwnProperty.call(params, token) ? String(params[token]) : `{${token}}`;
  });
}

export function createTranslator(locale: SupportedLocale) {
  return (key: TranslationKey, params?: Record<string, string | number>): string =>
    translate(locale, key, params);
}

export const SUPPORTED_LOCALES: ReadonlyArray<{ code: SupportedLocale; label: string; nativeLabel: string }> = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
];
