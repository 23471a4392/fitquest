// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  calculatePersonalizedMacros,
  distributeMacrosAcrossMeals,
} from '../src/recipes/macroCalculator';

describe('Personalized Macro Calculator & Meal Distribution', () => {
  it('clamps invalid values and differentiates goals accurately', () => {
    const loss = calculatePersonalizedMacros(70, 'weight_loss', 20);
    const fitness = calculatePersonalizedMacros(70, 'fitness', 20);
    expect(fitness.dailyCalories).toBeGreaterThan(loss.dailyCalories);
    expect(loss.proteinGrams).toBeGreaterThanOrEqual(fitness.proteinGrams);
    expect((loss.proteinPct ?? 0) + (loss.carbsPct ?? 0) + (loss.fatPct ?? 0)).toBe(100);

    const floorCheck = calculatePersonalizedMacros(10, 'weight_loss', -5);
    expect(floorCheck.dailyCalories).toBeGreaterThanOrEqual(1200);
  });

  it('allocates daily targets cleanly across breakfast, lunch, dinner, and snack', () => {
    const targets = calculatePersonalizedMacros(72, 'maintain_weight', 35);
    const dist = distributeMacrosAcrossMeals(targets);
    const sumCal = dist.breakfast.calories + dist.lunch.calories + dist.dinner.calories + dist.snack.calories;
    expect(Math.abs(sumCal - targets.dailyCalories)).toBeLessThanOrEqual(5);
  });
});
