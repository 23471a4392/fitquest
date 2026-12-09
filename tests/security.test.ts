// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  clampFiniteNumber,
  computeIntegritySignature,
  isSafeDisplaySlug,
  safeParseJson,
  sanitizeTextInput,
  verifyIntegritySignature,
} from '../src/security/sanitizer';

describe('Security & Input Sanitization', () => {
  it('strips HTML tags, scripts, and control chars from user text', () => {
    expect(sanitizeTextInput('<script>alert(1)</script>Alex\u0007 Run')).toBe('alert(1)Alex Run');
    expect(sanitizeTextInput('javascript:alert(99)  Hero')).toBe('alert(99) Hero');
    expect(sanitizeTextInput('   Clean   Runner   ', 10)).toBe('Clean Runn');
  });

  it('guards numeric values against NaN, Infinity, and out-of-range inputs', () => {
    expect(clampFiniteNumber(NaN, 10, 100, 50)).toBe(50);
    expect(clampFiniteNumber(Infinity, 10, 100, 50)).toBe(50);
    expect(clampFiniteNumber(-50, 10, 100, 50)).toBe(10);
    expect(clampFiniteNumber(250, 10, 100, 50)).toBe(100);
    expect(clampFiniteNumber('72.5', 30, 300, 70)).toBe(72.5);
  });

  it('prevents prototype pollution during JSON deserialization', () => {
    const malicious = '{"name":"Alex","__proto__":{"polluted":true},"constructor":{"bad":1}}';
    const parsed = safeParseJson<Record<string, unknown>>(malicious, {});
    expect(parsed.name).toBe('Alex');
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'constructor')).toBe(false);
  });

  it('validates safe display slugs', () => {
    expect(isSafeDisplaySlug('runner_alex-01')).toBe(true);
    expect(isSafeDisplaySlug('../etc/passwd')).toBe(false);
    expect(isSafeDisplaySlug('<img src=x>')).toBe(false);
  });

  it('generates and verifies deterministic integrity signatures', () => {
    const entry = { playerName: 'Alex', score: 4200, distanceMeters: 3000 };
    const sig = computeIntegritySignature(entry);
    expect(verifyIntegritySignature(entry, sig)).toBe(true);
    expect(verifyIntegritySignature({ ...entry, score: 999999 }, sig)).toBe(false);
    expect(verifyIntegritySignature(entry, 'invalid')).toBe(false);
  });
});
