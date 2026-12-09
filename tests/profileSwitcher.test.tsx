import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProfileSwitcherModal } from '../src/components/ProfileSwitcherModal';
import type { ProfileVaultRecord } from '../src/auth/profileSessionManager';

const MOCK_PROFILES: ProfileVaultRecord[] = [
  {
    id: 'prof_alex',
    profile: {
      name: 'Alex',
      age: 26,
      gender: 'Prefer not to say',
      heightCm: 175,
      currentWeightKg: 75,
      targetWeightKg: 70,
      fitnessGoal: 'weight_loss',
      initialBMI: 24.5,
      initialBMICategory: 'Normal',
    },
    passcodeHash: {
      algorithm: 'PBKDF2-SHA256',
      iterations: 100000,
      saltHex: 'abcd',
      hashHex: '1234',
    },
    createdAt: '2026-12-01T00:00:00Z',
    lastActiveAt: '2026-12-09T00:00:00Z',
  },
];

describe('ProfileSwitcherModal UI', () => {
  it('prompts for PIN when selecting a locked profile and submits verification', async () => {
    const onSwitch = vi.fn().mockResolvedValue({ ok: true });
    const onClose = vi.fn();

    render(
      <ProfileSwitcherModal
        isOpen={true}
        profiles={MOCK_PROFILES}
        activeProfileName={null}
        onSwitchProfile={onSwitch}
        onDeleteProfile={vi.fn()}
        onCreateNew={vi.fn()}
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByText('Alex'));
    const input = screen.getByPlaceholderText(/Enter profile PIN/i);
    fireEvent.change(input, { target: { value: '1234' } });
    fireEvent.click(screen.getByText(/Unlock & Switch/i));

    await waitFor(() => {
      expect(onSwitch).toHaveBeenCalledWith('prof_alex', '1234');
      expect(onClose).toHaveBeenCalled();
    });
  });
});
