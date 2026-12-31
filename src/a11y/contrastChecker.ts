export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface ContrastReport {
  foreground: string;
  background: string;
  ratio: number;
  aaNormalText: boolean;
  aaLargeText: boolean;
  aaaNormalText: boolean;
  aaaLargeText: boolean;
  grade: 'AAA' | 'AA' | 'AA-Large' | 'FAIL';
}

export function parseHexColor(hex: string): RgbColor | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(cleaned)) {
    return {
      r: parseInt(cleaned[0] + cleaned[0], 16),
      g: parseInt(cleaned[1] + cleaned[1], 16),
      b: parseInt(cleaned[2] + cleaned[2], 16),
    };
  }
  if (/^[0-9a-f]{6}$/i.test(cleaned)) {
    return {
      r: parseInt(cleaned.slice(0, 2), 16),
      g: parseInt(cleaned.slice(2, 4), 16),
      b: parseInt(cleaned.slice(4, 6), 16),
    };
  }
  return null;
}

function linearizeChannel(channel: number): number {
  const s = Math.max(0, Math.min(255, channel)) / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function computeRelativeLuminance(rgb: RgbColor): number {
  return (
    0.2126 * linearizeChannel(rgb.r) +
    0.7152 * linearizeChannel(rgb.g) +
    0.0722 * linearizeChannel(rgb.b)
  );
}

export function computeContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const fg = parseHexColor(foregroundHex);
  const bg = parseHexColor(backgroundHex);
  if (!fg || !bg) {
    throw new Error(`Invalid hex color input: fg=${foregroundHex}, bg=${backgroundHex}`);
  }
  const l1 = computeRelativeLuminance(fg);
  const l2 = computeRelativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

export function evaluateContrast(foregroundHex: string, backgroundHex: string): ContrastReport {
  const ratio = computeContrastRatio(foregroundHex, backgroundHex);
  const aaNormalText = ratio >= 4.5;
  const aaLargeText = ratio >= 3.0;
  const aaaNormalText = ratio >= 7.0;
  const aaaLargeText = ratio >= 4.5;

  let grade: ContrastReport['grade'] = 'FAIL';
  if (aaaNormalText) grade = 'AAA';
  else if (aaNormalText) grade = 'AA';
  else if (aaLargeText) grade = 'AA-Large';

  return {
    foreground: foregroundHex,
    background: backgroundHex,
    ratio,
    aaNormalText,
    aaLargeText,
    aaaNormalText,
    aaaLargeText,
    grade,
  };
}

export const FITQUEST_THEME_PAIRS: ReadonlyArray<{ name: string; fg: string; bg: string }> = [
  { name: 'Primary lime accent on slate-950', fg: '#84cc16', bg: '#020617' },
  { name: 'Primary body text (slate-100 on slate-950)', fg: '#f1f5f9', bg: '#020617' },
  { name: 'Secondary label (slate-400 on slate-900)', fg: '#94a3b8', bg: '#0f172a' },
  { name: 'Success emerald on slate-900', fg: '#34d399', bg: '#0f172a' },
  { name: 'Warning amber on slate-900', fg: '#fbbf24', bg: '#0f172a' },
  { name: 'Danger rose-400 on slate-900', fg: '#fb7185', bg: '#0f172a' },
];
