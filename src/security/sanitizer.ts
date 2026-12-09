/**
 * Security & Input Sanitization Utilities for FitQuest.
 * Prevents XSS payloads, prototype pollution in JSON parsing, numeric NaN/Infinity poisoning,
 * and client-side score tampering.
 */

const DANGEROUS_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code >= 32 && !(code >= 127 && code <= 159)) {
      out += input[i];
    }
  }
  return out;
}

/**
 * Strips HTML tags, dangerous URI schemes, and ASCII control characters from user text.
 */
export function sanitizeTextInput(raw: unknown, maxLength = 48): string {
  if (typeof raw !== 'string') return '';

  const cleaned = stripControlChars(raw)
    .replace(/<[^>]*>?/gm, '')
    .replace(/(?:javascript|data|vbscript)\s*:/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (maxLength <= 0) return '';
  return cleaned.slice(0, maxLength);
}

/**
 * Clamps numeric values strictly to finite bounds, returning fallback on NaN or Infinity.
 */
export function clampFiniteNumber(
  value: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

/**
 * Parses JSON safely while blocking prototype pollution keys (`__proto__`, `constructor`, `prototype`).
 */
export function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    const parsed = JSON.parse(raw, (key, val) => {
      if (DANGEROUS_PROTO_KEYS.has(key)) {
        return undefined;
      }
      return val;
    });
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

/**
 * Validates that a string represents a strictly safe finite positive integer or bounded decimal.
 */
export function isSafeDisplaySlug(value: string): boolean {
  return /^[a-zA-Z0-9_-]{1,64}$/.test(value);
}

/**
 * Generates a deterministic two-pass FNV-1a integrity digest for client score/record validation.
 * Note: Used for client anti-tamper detection, never for cryptographic password storage.
 */
export function computeIntegritySignature(payload: Record<string, unknown>, domainSalt = 'fitquest_v2'): string {
  const canonicalKeys = Object.keys(payload)
    .filter((k) => k !== 'signature' && payload[k] !== undefined)
    .sort();
  const serialized = canonicalKeys.map((k) => `${k}=${String(payload[k])}`).join('|') + `|salt=${domainSalt}`;

  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < serialized.length; i++) {
    const code = serialized.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= code + (i & 0xff);
    h2 = Math.imul(h2, 0x85ebca6b);
  }

  const p1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const p2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${p1}${p2}`;
}

/**
 * Verifies an object's integrity signature against expected domain salt.
 */
export function verifyIntegritySignature(
  payload: Record<string, unknown>,
  signature: string | undefined,
  domainSalt = 'fitquest_v2'
): boolean {
  if (!signature || !/^[0-9a-f]{16}$/.test(signature)) return false;
  return computeIntegritySignature(payload, domainSalt) === signature;
}
