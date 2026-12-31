// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  classifyGlycemicIndex,
  classifyGlycemicLoad,
  computeDailyGlycemicBudget,
  computeMealGlycemicProfile,
} from '../src/database/glycemicPlanner';
import { ALL_NUTRITION_ITEMS } from '../src/database/nutritionDatabase';

describe('Glycemic Index & Load Meal Planner', () => {
  it('classifies GI and GL zones accurately', () => {
    expect(classifyGlycemicIndex(42)).toBe('low');
    expect(classifyGlycemicIndex(62)).toBe('moderate');
    expect(classifyGlycemicIndex(80)).toBe('high');

    expect(classifyGlycemicLoad(8)).toBe('low');
    expect(classifyGlycemicLoad(15)).toBe('medium');
    expect(classifyGlycemicLoad(28)).toBe('high');
  });

  it('scores low-GI meals higher on rest days and high-GI higher post-run', () => {
    const lowGI = { ...ALL_NUTRITION_ITEMS[0], carbsGrams: 30, fiberGrams: 6, glycemicIndex: 40, glycemicLoad: 9 };
    const highGI = { ...ALL_NUTRITION_ITEMS[0], carbsGrams: 40, fiberGrams: 1, glycemicIndex: 82, glycemicLoad: 30 };

    const restLow = computeMealGlycemicProfile([lowGI], 'rest_day');
    const restHigh = computeMealGlycemicProfile([highGI], 'rest_day');
    expect(restLow.suitabilityScore).toBeGreaterThan(restHigh.suitabilityScore);

    const postHigh = computeMealGlycemicProfile([highGI], 'post_run');
    expect(postHigh.suitabilityScore).toBeGreaterThan(restHigh.suitabilityScore);
    expect(postHigh.netCarbsGrams).toBe(39);
  });

  it('scales daily GL budget with training mileage and reports status', () => {
    const restBudget = computeDailyGlycemicBudget(50, 'weight_loss', 0);
    const raceBudget = computeDailyGlycemicBudget(50, 'fitness', 21.1);
    expect(raceBudget.dailyGLTarget).toBeGreaterThan(restBudget.dailyGLTarget);
    expect(restBudget.status).toBe('on_target');

    const overBudget = computeDailyGlycemicBudget(120, 'weight_loss', 0);
    expect(overBudget.status).toBe('exceeded');
    expect(overBudget.remainingGL).toBeLessThan(0);
  });
});
