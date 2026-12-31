import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AchievementsScreen } from '../src/components/AchievementsScreen';
import type { Achievement } from '../src/types/game';

const sampleAchievements: Achievement[] = [
  {
    id: 'first-run',
    title: 'First Stride',
    description: 'Complete your first FitQuest run',
    icon: '🏅',
    unlocked: true,
    unlockedAt: '2026-12-30',
    progress: 1,
    target: 1,
  },
  {
    id: 'hydrator',
    title: 'Hydro Champion',
    description: 'Collect 25 water boosts',
    icon: '💧',
    unlocked: false,
    progress: 10,
    target: 25,
  },
];

describe('AchievementsScreen Component', () => {
  it('renders unlocked and locked badges with progress and triggers navigation', () => {
    const onBack = vi.fn();
    const onPlayNow = vi.fn();
    render(
      <AchievementsScreen
        achievements={sampleAchievements}
        onBack={onBack}
        onPlayNow={onPlayNow}
      />
    );

    expect(screen.getByText('First Stride')).toBeTruthy();
    expect(screen.getByText('Hydro Champion')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
