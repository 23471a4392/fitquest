// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { installMockLocalStorage } from './mockStorage';
import {
  deleteStoredProfile,
  getActiveSession,
  listStoredProfiles,
  logoutActiveSession,
  registerOrUpdateProfile,
  switchActiveProfile,
} from '../src/auth/profileSessionManager';
import type { PlayerProfile } from '../src/types/game';

const BASE_PROFILE: PlayerProfile = {
  name: 'Priya',
  age: 27,
  gender: 'Female',
  heightCm: 166,
  currentWeightKg: 64,
  targetWeightKg: 58,
  fitnessGoal: 'weight_loss',
  initialBMI: 23.2,
  initialBMICategory: 'Normal',
};

describe('Multi-Profile Session Manager & Lockout Protection', () => {
  beforeAll(() => {
    installMockLocalStorage();
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('registers profiles with PBKDF2 PIN and verifies passcode on switch', async () => {
    const { record, session } = await registerOrUpdateProfile(BASE_PROFILE, '4829');
    expect(record.passcodeHash?.algorithm).toBe('PBKDF2-SHA256');
    expect(session.activeProfileId).toBe(record.id);
    expect(listStoredProfiles().length).toBe(1);

    logoutActiveSession();
    expect(getActiveSession()).toBeNull();

    const failSwitch = await switchActiveProfile(record.id, '0000');
    expect(failSwitch.ok).toBe(false);

    const okSwitch = await switchActiveProfile(record.id, '4829');
    expect(okSwitch.ok).toBe(true);
    expect(getActiveSession()?.activeProfileId).toBe(record.id);
  });

  it('locks profile temporarily after 5 consecutive invalid passcodes', async () => {
    const { record } = await registerOrUpdateProfile(BASE_PROFILE, '9911');

    for (let i = 0; i < 4; i++) {
      const res = await switchActiveProfile(record.id, '1111', 1000);
      expect(res.ok).toBe(false);
      expect(res.reason).toContain('Incorrect');
    }

    const fifth = await switchActiveProfile(record.id, '1111', 1000);
    expect(fifth.ok).toBe(false);
    expect(fifth.reason).toContain('locked');

    // Even valid PIN blocked during lockout window
    const duringLock = await switchActiveProfile(record.id, '9911', 5000);
    expect(duringLock.ok).toBe(false);
    expect(duringLock.reason).toContain('Try again');
  });

  it('deletes profile and clears matching active session', async () => {
    const { record } = await registerOrUpdateProfile(BASE_PROFILE);
    const remaining = deleteStoredProfile(record.id);
    expect(remaining.length).toBe(0);
    expect(getActiveSession()).toBeNull();
  });
});
