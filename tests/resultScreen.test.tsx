import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ResultScreen } from '../src/components/ResultScreen';
import { GAME_LEVELS } from '../src/data/gameConstants';
import { generateGameSummary } from '../src/utils/gameLogic';

const PLAYER = {
  name: 'Alex',
  age: 25,
  heightCm: 175,
  currentWeightKg: 76,
  targetWeightKg: 70,
  fitnessGoal: 'weight_loss' as const,
  initialBMI: 24.8,
  initialBMICategory: 'Normal' as const,
};

describe('ResultScreen Metabolic Evaluation & Recovery Audit', () => {
  it('renders metabolic burn, refuel menu, and goal completion banner', () => {
    const summary = generateGameSummary(PLAYER, GAME_LEVELS[0], 75.4, 90, 1000, 14, 1, 0, 2, 300, true);
    render(
      <ResultScreen
        summary={summary}
        hasNextLevel={true}
        onPlayAgain={vi.fn()}
        onNextLevel={vi.fn()}
        onGoToLeaderboard={vi.fn()}
        onGoHome={vi.fn()}
      />
    );

    expect(screen.getByText(/Goal Achieved – Quest Complete!/i)).toBeTruthy();
    expect(screen.getByText(/Metabolic & Post-Run Recovery Audit/i)).toBeTruthy();
    expect(screen.getByText(/kcal/i)).toBeTruthy();
    expect(screen.getByText(/Greek Yogurt Bowl/i)).toBeTruthy();
  });

  it('displays accurate early termination header when health drops to zero', () => {
    const summary = generateGameSummary(PLAYER, GAME_LEVELS[0], 76.2, 0, 420, 3, 5, 4, 0, 45, false);
    render(
      <ResultScreen
        summary={summary}
        hasNextLevel={true}
        onPlayAgain={vi.fn()}
        onNextLevel={vi.fn()}
        onGoToLeaderboard={vi.fn()}
        onGoHome={vi.fn()}
      />
    );

    expect(screen.getByText(/Run Ended Early – Health Depleted/i)).toBeTruthy();
  });
});
