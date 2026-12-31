import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PlayerSetupScreen } from '../src/components/PlayerSetupScreen';

describe('PlayerSetupScreen Component', () => {
  it('validates empty runner name and short optional PIN before submission', () => {
    const onComplete = vi.fn();
    const onBack = vi.fn();
    render(<PlayerSetupScreen initialProfile={null} onComplete={onComplete} onBack={onBack} />);

    fireEvent.click(screen.getByRole('button', { name: /confirm profile & play/i }));
    expect(screen.getByText(/Please enter your runner name/i)).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled();

    fireEvent.change(screen.getByPlaceholderText('e.g. Alex'), { target: { value: 'Arjun' } });
    fireEvent.change(screen.getByPlaceholderText(/Leave blank/i), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: /confirm profile & play/i }));
    expect(screen.getByText(/at least 4 characters/i)).toBeTruthy();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('submits valid athlete profile with optional passcode and handles Cancel', () => {
    const onComplete = vi.fn();
    const onBack = vi.fn();
    render(<PlayerSetupScreen initialProfile={null} onComplete={onComplete} onBack={onBack} />);

    fireEvent.change(screen.getByPlaceholderText('e.g. Alex'), { target: { value: 'Meera' } });
    fireEvent.change(screen.getByPlaceholderText(/Leave blank/i), { target: { value: '4321' } });
    fireEvent.click(screen.getByRole('button', { name: /confirm profile & play/i }));

    expect(onComplete).toHaveBeenCalledTimes(1);
    const [profile, passcode] = onComplete.mock.calls[0];
    expect(profile.name).toBe('Meera');
    expect(profile.initialBMI).toBeGreaterThan(15);
    expect(passcode).toBe('4321');

    fireEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
