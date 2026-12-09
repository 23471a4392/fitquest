// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { GAME_LEVELS } from '../src/data/gameConstants';
import {
  calculateBMI,
  calculateHydrationEfficiency,
  calculateStreakBonus,
  generateGameSummary,
  simulateWeightChange,
} from '../src/utils/gameLogic';

describe('FitQuest Game Logic & BMI Math', () => {
  it('guards calculateBMI against NaN and zero inputs', () => {
    expect(calculateBMI(NaN, 175)).toBe(0);
    expect(calculateBMI(70, 0)).toBe(0);
    expect(calculateBMI(70, -180)).toBe(0);
  });

  it('recovers weight back toward target for maintain_weight after junk drift', () => {
    const afterJunk = simulateWeightChange(70, 70, 'maintain_weight', false, 0.2);
    expect(afterJunk).toBeGreaterThan(70);
    const recovered = simulateWeightChange(afterJunk, 70, 'maintain_weight', true, -0.1);
    expect(recovered).toBeLessThan(afterJunk);
    expect(recovered).toBeGreaterThanOrEqual(70);
  });

  it('awards maintain_weight BMI equilibrium bonus and avoids NaN scores', () => {
    const summary = generateGameSummary(
      {
        name: 'Alex',
        age: 26,
        heightCm: 175,
        currentWeightKg: 70,
        targetWeightKg: 70,
        fitnessGoal: 'maintain_weight',
        initialBMI: 22.9,
        initialBMICategory: 'Normal',
      },
      GAME_LEVELS[0],
      70.1,
      95,
      1000,
      10,
      1,
      0,
      2,
      60,
      true
    );

    expect(summary.scoreBreakdown.bmiImprovementBonus).toBe(500);
    expect(Number.isFinite(summary.finalScore)).toBe(true);
    expect(summary.rank).toBe('S');
  });

  it('calculates streak bonuses and hydration efficiency safely', () => {
    expect(calculateStreakBonus(2)).toBe(0);
    expect(calculateStreakBonus(10)).toBe(150);
    expect(calculateHydrationEfficiency(3, 120)).toBeGreaterThan(80);
  });
});
