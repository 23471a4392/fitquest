import { describe, expect, it } from 'vitest';
import { calculatePersonalizedMacros } from '../src/recipes/macroCalculator';
import { HEALTHY_SWAP_DATABASE } from '../src/recipes/healthySwaps';
import { getPostWorkoutRefuelPlan } from '../src/recipes/postWorkoutRefuel';
import { DIETARY_MYTHS } from '../src/coaching/dietaryMythBuster';

describe('Recipes & Nutrition Coaching Integration', () => {
  it('calculates goal-adjusted macros and hydration scaling with weekly mileage', () => {
    const cut = calculatePersonalizedMacros(75, 'weight_loss', 20);
    const build = calculatePersonalizedMacros(75, 'fitness', 50);

    expect(build.dailyCalories).toBeGreaterThan(cut.dailyCalories);
    expect(cut.proteinGrams).toBe(Math.round(75 * 2.0));
    expect(build.proteinGrams).toBe(Math.round(75 * 1.85));
    expect(cut.carbsGrams).toBeGreaterThanOrEqual(80);
    expect(cut.waterLiters).toBe(3.3);
    expect(build.waterLiters).toBeGreaterThan(cut.waterLiters);
    expect((cut.proteinPct ?? 0) + (cut.carbsPct ?? 0) + (cut.fatPct ?? 0)).toBe(100);
  });

  it('maintains consistent calorie savings math across healthy swaps and refuel tiers', () => {
    expect(HEALTHY_SWAP_DATABASE.length).toBeGreaterThanOrEqual(3);
    for (const swap of HEALTHY_SWAP_DATABASE) {
      expect(swap.unhealthyCalories - swap.healthyCalories).toBe(swap.calorieSavings);
      expect(swap.calorieSavings).toBeGreaterThan(0);
    }

    const shortRun = getPostWorkoutRefuelPlan(5, 70);
    const longRun = getPostWorkoutRefuelPlan(18, 70);
    expect(shortRun.carbToProteinRatio).toBe('3:1');
    expect(longRun.carbToProteinRatio).toBe('4:1');
    expect(longRun.targetCarbsGrams).toBeGreaterThan(shortRun.targetCarbsGrams);
    expect(longRun.hydrationTargetMl).toBeGreaterThan(shortRun.hydrationTargetMl);
  });

  it('ships evidence-backed dietary myths with complete fields', () => {
    expect(DIETARY_MYTHS.length).toBeGreaterThanOrEqual(3);
    for (const entry of DIETARY_MYTHS) {
      expect(entry.myth.length).toBeGreaterThan(10);
      expect(entry.truth.length).toBeGreaterThan(10);
      expect(entry.scientificEvidence.length).toBeGreaterThan(10);
    }
  });
});
