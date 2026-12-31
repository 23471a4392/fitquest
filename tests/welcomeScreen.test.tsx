import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WelcomeScreen } from '../src/components/WelcomeScreen';
import type { PlayerProfile } from '../src/types/game';

const mockPlayer: PlayerProfile = {
  name: 'Riya',
  age: 25,
  heightCm: 168,
  currentWeightKg: 64,
  targetWeightKg: 60,
  fitnessGoal: 'fitness',
  initialBMI: 22.7,
  initialBMICategory: 'Normal',
};

describe('WelcomeScreen Component', () => {
  it('renders hero actions and triggers all primary navigation callbacks', () => {
    const callbacks = {
      onStartGame: vi.fn(),
      onOpenSetup: vi.fn(),
      onOpenHowToPlay: vi.fn(),
      onOpenLeaderboard: vi.fn(),
      onOpenAbout: vi.fn(),
      onOpenLevelSelect: vi.fn(),
      onOpenDailyChallenges: vi.fn(),
      onOpenAchievements: vi.fn(),
      onOpenStatistics: vi.fn(),
      onOpenMetabolicLab: vi.fn(),
      onOpenNutritionExplorer: vi.fn(),
      onOpenTrainingPlanner: vi.fn(),
      onOpenRecipePlanner: vi.fn(),
      onOpenSettings: vi.fn(),
    };

    render(<WelcomeScreen player={mockPlayer} {...callbacks} />);
    expect(screen.getByRole('heading', { name: /fitquest/i })).toBeTruthy();
    expect(screen.getByText(/Runner:\s*Riya/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /how to play/i }));
    fireEvent.click(screen.getByRole('button', { name: /leaderboard/i }));
    fireEvent.click(screen.getByRole('button', { name: /achievements/i }));
    fireEvent.click(screen.getByRole('button', { name: /settings/i }));

    expect(callbacks.onOpenHowToPlay).toHaveBeenCalledTimes(1);
    expect(callbacks.onOpenLeaderboard).toHaveBeenCalledTimes(1);
    expect(callbacks.onOpenAchievements).toHaveBeenCalledTimes(1);
    expect(callbacks.onOpenSettings).toHaveBeenCalledTimes(1);
  });

  it('renders cleanly when no player profile exists yet', () => {
    render(
      <WelcomeScreen
        player={null}
        onStartGame={vi.fn()}
        onOpenSetup={vi.fn()}
        onOpenHowToPlay={vi.fn()}
        onOpenLeaderboard={vi.fn()}
        onOpenAbout={vi.fn()}
        onOpenLevelSelect={vi.fn()}
        onOpenDailyChallenges={vi.fn()}
        onOpenAchievements={vi.fn()}
        onOpenStatistics={vi.fn()}
        onOpenSettings={vi.fn()}
      />
    );
    expect(screen.getByText(/Eat Smart/i)).toBeTruthy();
  });
});
