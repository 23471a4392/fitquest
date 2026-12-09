import type { PlayerProfile } from '../types/game';
import {
  generateSessionToken,
  hashPasscode,
  verifyPasscode,
  type HashedPasscodeRecord,
} from '../security/authCrypto';
import { safeParseJson, sanitizeTextInput } from '../security/sanitizer';
import { sanitizePlayerProfile } from '../security/storageValidators';
import { savePlayer } from '../utils/storage';

const VAULT_KEY = 'fitquest_profile_vault_v1';
const SESSION_KEY = 'fitquest_active_session_v1';
const LOCKOUT_KEY = 'fitquest_auth_lockout_v1';

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 2 * 60 * 1000;

export interface ProfileVaultRecord {
  id: string;
  profile: PlayerProfile;
  passcodeHash?: HashedPasscodeRecord;
  createdAt: string;
  lastActiveAt: string;
}

export interface ProfileSession {
  activeProfileId: string;
  token: string;
  issuedAt: number;
  expiresAt: number;
}

interface LockoutTracker {
  failures: number;
  lockedUntil: number;
}

function makeProfileId(name: string): string {
  const slug = sanitizeTextInput(name, 20)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  return `prof_${slug || 'runner'}`;
}

export function listStoredProfiles(): ProfileVaultRecord[] {
  try {
    const raw = localStorage.getItem(VAULT_KEY);
    const parsed = safeParseJson<unknown[]>(raw, []);
    if (!Array.isArray(parsed)) return [];

    const out: ProfileVaultRecord[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Record<string, unknown>;
      const profile = sanitizePlayerProfile(r.profile);
      const id = sanitizeTextInput(r.id, 48);
      if (!profile || !id) continue;
      out.push({
        id,
        profile,
        passcodeHash: r.passcodeHash as HashedPasscodeRecord | undefined,
        createdAt: sanitizeTextInput(r.createdAt, 32) || new Date().toISOString(),
        lastActiveAt: sanitizeTextInput(r.lastActiveAt, 32) || new Date().toISOString(),
      });
    }
    return out;
  } catch {
    return [];
  }
}

function writeVault(records: ProfileVaultRecord[]): void {
  try {
    localStorage.setItem(VAULT_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

function getLockoutState(): Record<string, LockoutTracker> {
  try {
    return safeParseJson<Record<string, LockoutTracker>>(localStorage.getItem(LOCKOUT_KEY), {});
  } catch {
    return {};
  }
}

function setLockoutState(state: Record<string, LockoutTracker>): void {
  try {
    localStorage.setItem(LOCKOUT_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function getActiveSession(nowMs = Date.now()): ProfileSession | null {
  try {
    const session = safeParseJson<ProfileSession | null>(localStorage.getItem(SESSION_KEY), null);
    if (!session || !session.activeProfileId || !session.token) return null;
    if (!Number.isFinite(session.expiresAt) || session.expiresAt <= nowMs) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

function issueSession(profileId: string, nowMs = Date.now()): ProfileSession {
  const session: ProfileSession = {
    activeProfileId: profileId,
    token: generateSessionToken(),
    issuedAt: nowMs,
    expiresAt: nowMs + SESSION_TTL_MS,
  };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
  return session;
}

export function logoutActiveSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export async function registerOrUpdateProfile(
  profileInput: PlayerProfile,
  passcode?: string
): Promise<{ record: ProfileVaultRecord; session: ProfileSession }> {
  const sanitized = sanitizePlayerProfile(profileInput);
  if (!sanitized) {
    throw new Error('Invalid player profile payload.');
  }

  const vault = listStoredProfiles();
  const id = makeProfileId(sanitized.name);
  const nowIso = new Date().toISOString();
  const existingIdx = vault.findIndex((v) => v.id === id);

  let passcodeHash = existingIdx >= 0 ? vault[existingIdx].passcodeHash : undefined;
  if (passcode && passcode.trim().length > 0) {
    passcodeHash = await hashPasscode(passcode.trim());
  }

  const record: ProfileVaultRecord = {
    id,
    profile: sanitized,
    passcodeHash,
    createdAt: existingIdx >= 0 ? vault[existingIdx].createdAt : nowIso,
    lastActiveAt: nowIso,
  };

  if (existingIdx >= 0) {
    vault[existingIdx] = record;
  } else {
    vault.unshift(record);
  }

  writeVault(vault.slice(0, 20));
  savePlayer(sanitized);
  const session = issueSession(id);
  return { record, session };
}

export async function switchActiveProfile(
  profileId: string,
  passcodeCandidate?: string,
  nowMs = Date.now()
): Promise<{ ok: boolean; reason?: string; record?: ProfileVaultRecord; session?: ProfileSession }> {
  const vault = listStoredProfiles();
  const record = vault.find((v) => v.id === profileId);
  if (!record) {
    return { ok: false, reason: 'Profile not found.' };
  }

  if (record.passcodeHash) {
    const lockouts = getLockoutState();
    const tracker = lockouts[profileId] || { failures: 0, lockedUntil: 0 };

    if (tracker.lockedUntil > nowMs) {
      const waitSec = Math.ceil((tracker.lockedUntil - nowMs) / 1000);
      return { ok: false, reason: `Too many failed attempts. Try again in ${waitSec}s.` };
    }

    const valid = passcodeCandidate
      ? await verifyPasscode(passcodeCandidate, record.passcodeHash)
      : false;

    if (!valid) {
      const nextFailures = tracker.failures + 1;
      lockouts[profileId] = {
        failures: nextFailures,
        lockedUntil: nextFailures >= MAX_FAILED_ATTEMPTS ? nowMs + LOCKOUT_DURATION_MS : 0,
      };
      setLockoutState(lockouts);
      return {
        ok: false,
        reason:
          nextFailures >= MAX_FAILED_ATTEMPTS
            ? 'Profile temporarily locked due to repeated invalid PINs.'
            : 'Incorrect profile passcode.',
      };
    }

    delete lockouts[profileId];
    setLockoutState(lockouts);
  }

  record.lastActiveAt = new Date(nowMs).toISOString();
  writeVault(vault);
  savePlayer(record.profile);
  const session = issueSession(record.id, nowMs);
  return { ok: true, record, session };
}

export function deleteStoredProfile(profileId: string): ProfileVaultRecord[] {
  const filtered = listStoredProfiles().filter((v) => v.id !== profileId);
  writeVault(filtered);
  const session = getActiveSession();
  if (session?.activeProfileId === profileId) {
    logoutActiveSession();
  }
  return filtered;
}
