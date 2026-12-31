// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  ALL_CATALOG_ITEMS,
  ALL_NUTRITION_ITEMS,
  ALL_SUPPLEMENT_ITEMS,
  getFoodById,
  getFoodsByCategory,
  getFoodsByIds,
  getNutritionCatalogStats,
  searchFoods,
} from '../src/database/nutritionDatabase';

describe('Rich Nutrition Catalog & O(1) Lookup Index', () => {
  it('populates glycemic, digestibility, hydration, and micronutrient fields', () => {
    const sample = ALL_NUTRITION_ITEMS[0];
    expect(typeof sample.glycemicIndex).toBe('number');
    expect(typeof sample.glycemicLoad).toBe('number');
    expect(sample.digestibilitySpeed).toBeDefined();
    expect(typeof sample.hydrationIndex).toBe('number');
    expect(sample.micronutrients).toBeDefined();
  });

  it('indexes both foods and supplements for O(1) lookup without duplicates', () => {
    expect(ALL_SUPPLEMENT_ITEMS.length).toBeGreaterThan(0);
    expect(ALL_CATALOG_ITEMS.length).toBe(
      ALL_NUTRITION_ITEMS.length + ALL_SUPPLEMENT_ITEMS.length
    );

    const protein = getFoodById('protein_1');
    expect(protein?.name).toContain('Chicken');

    const supp = getFoodById('supp_1');
    expect(supp?.category).toBe('Supplements');

    const deduped = getFoodsByIds(['protein_1', 'protein_1', 'supp_1', 'missing_id', '  ']);
    expect(deduped.map((i) => i.id)).toEqual(['protein_1', 'supp_1']);
  });

  it('computes accurate catalog stats and supports supplement category filter', () => {
    const stats = getNutritionCatalogStats(false);
    expect(stats.totalFoods).toBe(ALL_NUTRITION_ITEMS.length);
    expect(stats.healthyCount + stats.unhealthyCount).toBe(ALL_NUTRITION_ITEMS.length);
    expect(stats.categoryCounts.Fruits).toBeGreaterThan(0);
    expect(stats.categoryCounts['Junk Food']).toBeGreaterThan(0);

    const extendedStats = getNutritionCatalogStats(true);
    expect(extendedStats.totalCatalogEntries).toBe(ALL_CATALOG_ITEMS.length);
    expect(extendedStats.categoryCounts.Supplements).toBe(ALL_SUPPLEMENT_ITEMS.length);

    expect(getFoodsByCategory('supplements').length).toBe(ALL_SUPPLEMENT_ITEMS.length);
    expect(searchFoods('chicken', 0)).toEqual([]);
  });
});
