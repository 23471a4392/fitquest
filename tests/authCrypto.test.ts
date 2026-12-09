// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  constantTimeEqual,
  generateSessionToken,
  hashPasscode,
  verifyPasscode,
} from '../src/security/authCrypto';

describe('WebCrypto PBKDF2 Authentication Helpers', () => {
  it('hashes passcodes with unique random salts and verifies accurately', async () => {
    const recA = await hashPasscode('fit2026!', undefined, 10_000);
    const recB = await hashPasscode('fit2026!', undefined, 10_000);

    expect(recA.saltHex).not.toBe(recB.saltHex);
    expect(recA.hashHex).not.toBe(recB.hashHex);
    expect(await verifyPasscode('fit2026!', recA)).toBe(true);
    expect(await verifyPasscode('wrongpin', recA)).toBe(false);
  });

  it('rejects short passcodes and produces high-entropy session tokens', async () => {
    await expect(hashPasscode('123')).rejects.toThrow();
    const t1 = generateSessionToken();
    const t2 = generateSessionToken();
    expect(t1).toMatch(/^[0-9a-f]{64}$/);
    expect(t1).not.toBe(t2);
  });

  it('compares hashes in constant time safely', () => {
    expect(constantTimeEqual('abcdef', 'abcdef')).toBe(true);
    expect(constantTimeEqual('abcdef', 'abcdeg')).toBe(false);
    expect(constantTimeEqual('abcdef', 'abc')).toBe(false);
  });
});
