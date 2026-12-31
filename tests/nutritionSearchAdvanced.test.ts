// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  compareFoodsHeadToHead,
  computeNutrientDensityScore,
  queryNutritionDatabase,
  queryNutritionWithMeta,
} from '../src/database/nutritionSearchIndex';
import { ALL_NUTRITION_ITEMS } from '../src/database/nutritionDatabase';

describe('Advanced Nutrition Search Index, Ranking & Facets', () => {
  it('matches recommendedTiming tokens that previously got filtered out', () => {
    const avoidItems = queryNutritionDatabase({ query: 'avoid', limit: 15 });
    expect(avoidItems.length).toBeGreaterThan(0);
    expect(avoidItems.every((i) => !i.isHealthy)).toBe(true);
  });

  it('supports multi-token AND queries and fuzzy typo tolerance', () => {
    const multi = queryNutritionDatabase({ query: 'grilled chicken', limit: 10 });
    expect(multi.length).toBeGreaterThan(0);
    expect(
      multi.every(
        (i) => i.name.toLowerCase().includes('grilled') && i.name.toLowerCase().includes('chicken')
      )
    ).toBe(true);

    const fuzzyHits = queryNutritionDatabase({ query: 'chickn', fuzzy: true, limit: 10 });
    expect(fuzzyHits.some((i) => i.name.toLowerCase().includes('chicken'))).toBe(true);
  });

  it('sorts by density, protein, and sodium ascending with pagination and facets', () => {
    const byProtein = queryNutritionDatabase({ sortBy: 'protein', limit: 10 });
    for (let i = 1; i < byProtein.length; i++) {
      expect(byProtein[i - 1].proteinGrams).toBeGreaterThanOrEqual(byProtein[i].proteinGrams);
    }

    const byDensity = queryNutritionDatabase({ sortBy: 'density', limit: 10 });
    for (let i = 1; i < byDensity.length; i++) {
      expect(computeNutrientDensityScore(byDensity[i - 1])).toBeGreaterThanOrEqual(
        computeNutrientDensityScore(byDensity[i])
      );
    }

    const page1 = queryNutritionWithMeta({ healthyOnly: true, offset: 0, limit: 5 });
    const page2 = queryNutritionWithMeta({ healthyOnly: true, offset: 5, limit: 5 });
    expect(page1.hasMore).toBe(true);
    expect(page1.items[0].id).not.toBe(page2.items[0].id);
    expect(page1.facets.unhealthyCount).toBe(0);
    expect(page1.totalMatches).toBe(page1.facets.healthyCount);
  });

  it('includes supplements when opted in and returns densityDelta in comparison', () => {
    const suppHits = queryNutritionDatabase({
      includeSupplements: true,
      category: 'Supplements',
      limit: 5,
    });
    expect(suppHits.length).toBeGreaterThan(0);

    const healthy = ALL_NUTRITION_ITEMS.find((i) => i.isHealthy)!;
    const junk = ALL_NUTRITION_ITEMS.find((i) => !i.isHealthy)!;
    const cmp = compareFoodsHeadToHead(healthy, junk);
    expect(typeof cmp.densityDelta).toBe('number');
  });
});
