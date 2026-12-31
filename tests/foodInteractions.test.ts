// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  FOOD_INTERACTIONS,
  analyzeMealInteractions,
  checkAllFoodCombinations,
  checkFoodCombination,
} from '../src/database/foodInteractions';

describe('Food Interaction Rules & Meal Analyzer', () => {
  it('detects synergistic, protective, and inhibitory pairings bidirectionally', () => {
    expect(FOOD_INTERACTIONS.length).toBeGreaterThanOrEqual(10);
    expect(checkFoodCombination('Spinach', 'Lemon')?.id).toBe('int_2');
    expect(checkFoodCombination('Lemon', 'Spinach')?.id).toBe('int_2');
    expect(checkFoodCombination('Beef Steak', 'Espresso')?.effectType).toBe('inhibitory');
    expect(checkFoodCombination('Tart Cherry Juice', 'Whey Isolate')?.effectType).toBe('protective');
    expect(checkFoodCombination('', 'Spinach')).toBeUndefined();
  });

  it('returns multiple interaction rules when a pair triggers more than one rule', () => {
    const hits = checkAllFoodCombinations('Spinach', 'Avocado');
    expect(hits.some((r) => r.id === 'int_6')).toBe(true);

    const ironDairy = checkAllFoodCombinations('Beef Steak', 'Milk');
    expect(ironDairy.length).toBeGreaterThanOrEqual(2);
  });

  it('analyzes a full meal and calculates net interaction score', () => {
    const strongMeal = analyzeMealInteractions([
      'Spinach Salad',
      'Fresh Lemon',
      'Avocado Slices',
      'Tart Cherry',
      'Whey Protein',
    ]);
    expect(strongMeal.synergies.length).toBeGreaterThanOrEqual(2);
    expect(strongMeal.protections.length).toBeGreaterThanOrEqual(1);
    expect(strongMeal.netInteractionScore).toBeGreaterThan(30);

    const inhibitedMeal = analyzeMealInteractions(['Lentil Bowl', 'Black Coffee']);
    expect(inhibitedMeal.inhibitions.length).toBe(1);
    expect(inhibitedMeal.netInteractionScore).toBeLessThan(0);
  });
});
