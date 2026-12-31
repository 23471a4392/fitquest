import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SettingsScreen } from '../src/components/SettingsScreen';
import type { GameSettings } from '../src/types/game';

const baseSettings: GameSettings = {
  soundEnabled: true,
  musicEnabled: false,
  soundVolume: 0.7,
  difficulty: 'normal',
  animationsEnabled: true,
  theme: 'dark',
};

describe('SettingsScreen Component', () => {
  it('renders settings controls and emits difficulty and volume updates', () => {
    const onUpdateSettings = vi.fn();
    const onResetData = vi.fn();
    const onBack = vi.fn();

    render(
      <SettingsScreen
        settings={baseSettings}
        onUpdateSettings={onUpdateSettings}
        onResetData={onResetData}
        onBack={onBack}
      />
    );

    expect(screen.getByText('Game Settings')).toBeTruthy();
    expect(screen.getByText('70%')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /pro athlete/i }));
    expect(onUpdateSettings).toHaveBeenCalledWith({
      ...baseSettings,
      difficulty: 'pro',
    });

    const slider = screen.getByRole('slider');
    fireEvent.change(slider, { target: { value: '0.5' } });
    expect(onUpdateSettings).toHaveBeenCalledWith({
      ...baseSettings,
      soundVolume: 0.5,
    });

    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
