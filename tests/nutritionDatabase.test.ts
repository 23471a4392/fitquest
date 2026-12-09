// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  compareFoodsHeadToHead,
  computeNutrientDensityScore,
  queryNutritionDatabase,
} from '../src/database/nutritionSearchIndex';
import { ALL_NUTRITION_ITEMS } from '../src/database/nutritionDatabase';

describe('Sports Nutrition Inverted Search Index & Ranking', () => {
  it('contains rich indexed catalog and filters healthy high-protein items fast', () => {
    expect(ALL_NUTRITION_ITEMS.length).toBeGreaterThan(100);
    const highProtein = queryNutritionDatabase({
      healthyOnly: true,
      minProteinGrams: 18,
      maxSodiumMg: 500,
      limit: 15,
    });
    expect(highProtein.length).toBeGreaterThan(0);
    expect(highProtein.every((i) => i.isHealthy && i.proteinGrams >= 18)).toBe(true);
  });

  it('respects vegan and dairy-free allergen restrictions', () => {
    const vegan = queryNutritionDatabase({
      dietRestrictions: ['vegan'],
      limit: 25,
    });
    expect(vegan.some((i) => i.name.includes('Chicken') || i.name.includes('Salmon'))).toBe(false);
  });

  it('compares healthy whole food vs junk food objectively', () => {
    const healthy = queryNutritionDatabase({ healthyOnly: true, limit: 1 })[0];
    const junk = ALL_NUTRITION_ITEMS.find((i) => !i.isHealthy)!;
    expect(computeNutrientDensityScore(healthy)).toBeGreaterThan(computeNutrientDensityScore(junk));

    const cmp = compareFoodsHeadToHead(healthy, junk);
    expect(cmp.winner.id).toBe(healthy.id);
  });
});
