import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TopHUD } from '../src/components/TopHUD';
import type { PlayerProfile } from '../src/types/game';

const PLAYER: PlayerProfile = {
  name: 'Alex',
  age: 26,
  heightCm: 175,
  currentWeightKg: 75,
  targetWeightKg: 70,
  fitnessGoal: 'weight_loss',
  initialBMI: 24.5,
  initialBMICategory: 'Normal',
};

describe('TopHUD Live AI Coach & Combo Display', () => {
  it('renders live combo multiplier and critical bonk coach warning when energy < 25', () => {
    render(
      <TopHUD
        player={PLAYER}
        currentWeight={74.5}
        health={80}
        energy={18}
        score={1450}
        distance={600}
        targetDistance={1000}
        activePowerUps={[]}
        healthyCount={3}
        junkCount={0}
        comboStreak={6}
        comboMultiplier={1.25}
        elapsedSeconds={32}
        soundEnabled={true}
        musicEnabled={false}
        onToggleSound={vi.fn()}
        onToggleMusic={vi.fn()}
        onPause={vi.fn()}
      />
    );

    expect(screen.getByText(/1\.25x \(6 streak\)/i)).toBeTruthy();
    expect(screen.getByText(/bonking zone/i)).toBeTruthy();
    expect(screen.getByText(/kcal/i)).toBeTruthy();
    expect(screen.getByText(/🔋 Glycogen/i)).toBeTruthy();
  });
});
