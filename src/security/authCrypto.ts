/**
 * Cryptographic authentication helpers using Web Crypto API (browser & Node 20+ compatible).
 * Uses PBKDF2-HMAC-SHA256 with 100,000 iterations and constant-time comparison.
 */

export interface HashedPasscodeRecord {
  algorithm: 'PBKDF2-SHA256';
  iterations: number;
  saltHex: string;
  hashHex: string;
}

const DEFAULT_ITERATIONS = 100_000;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): Uint8Array {
  const normalized = hex.trim().toLowerCase();
  if (normalized.length % 2 !== 0 || !/^[0-9a-f]+$/.test(normalized)) {
    throw new Error('Invalid hex string');
  }
  const bytes = new Uint8Array(normalized.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(normalized.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

/**
 * Constant-time string comparison for fixed-length hex digests.
 */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function generateRandomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export async function hashPasscode(
  passcode: string,
  saltHex?: string,
  iterations = DEFAULT_ITERATIONS
): Promise<HashedPasscodeRecord> {
  if (!passcode || passcode.length < 4) {
    throw new Error('Passcode must be at least 4 characters long.');
  }
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    throw new Error('WebCrypto SubtleCrypto is unavailable in this environment.');
  }

  const salt = saltHex ? fromHex(saltHex) : fromHex(generateRandomHex(16));
  const saltBuffer = new Uint8Array(salt).buffer;
  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(passcode),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBuffer,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return {
    algorithm: 'PBKDF2-SHA256',
    iterations,
    saltHex: toHex(salt),
    hashHex: toHex(new Uint8Array(derivedBits)),
  };
}

export async function verifyPasscode(
  candidate: string,
  record: HashedPasscodeRecord
): Promise<boolean> {
  if (!candidate || !record || record.algorithm !== 'PBKDF2-SHA256') return false;
  try {
    const recomputed = await hashPasscode(candidate, record.saltHex, record.iterations);
    return constantTimeEqual(recomputed.hashHex, record.hashHex);
  } catch {
    return false;
  }
}
