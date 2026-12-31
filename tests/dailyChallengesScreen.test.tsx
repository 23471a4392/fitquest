import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DailyChallengesScreen } from '../src/components/DailyChallengesScreen';
import type { DailyChallenge } from '../src/types/game';

const sampleChallenges: DailyChallenge[] = [
  {
    id: 'dc-1',
    title: 'Green Streak',
    description: 'Collect 10 healthy foods',
    icon: '🥦',
    current: 10,
    target: 10,
    bonusPoints: 300,
    completed: true,
    claimed: false,
  },
  {
    id: 'dc-2',
    title: 'Distance Builder',
    description: 'Run 2,000 meters',
    icon: '🏃',
    current: 800,
    target: 2000,
    bonusPoints: 400,
    completed: false,
    claimed: false,
  },
];

describe('DailyChallengesScreen Component', () => {
  it('renders challenge progress and lets players claim completed rewards', () => {
    const onClaimReward = vi.fn();
    const onBack = vi.fn();
    const onPlayNow = vi.fn();

    render(
      <DailyChallengesScreen
        challenges={sampleChallenges}
        onClaimReward={onClaimReward}
        onBack={onBack}
        onPlayNow={onPlayNow}
      />
    );

    expect(screen.getByText('Green Streak')).toBeTruthy();
    expect(screen.getByText('Distance Builder')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /claim/i }));
    expect(onClaimReward).toHaveBeenCalledWith('dc-1');

    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
