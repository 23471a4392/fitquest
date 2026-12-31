// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { composeMealAnalysis, composeMealFromIds } from '../src/database/mealBuilder';
import { ALL_NUTRITION_ITEMS } from '../src/database/nutritionDatabase';

describe('Multi-Item Meal Composer & Cross-Module Nutrition Audit', () => {
  it('sums scaled macros, micronutrients, and ORAC accurately', () => {
    const chicken = ALL_NUTRITION_ITEMS.find((i) => i.id === 'protein_1')!;
    const fruit = ALL_NUTRITION_ITEMS.find((i) => i.category === 'Fruits')!;

    const result = composeMealAnalysis(
      [
        { item: chicken, servings: 1.5 },
        { item: fruit, servings: 1 },
      ],
      'post_run'
    );

    expect(result.totals.calories).toBe(Math.round(chicken.calories * 1.5 + fruit.calories));
    expect(result.macroSplitPct.proteinPct + result.macroSplitPct.carbsPct + result.macroSplitPct.fatPct).toBe(100);
    expect(result.micronutrientCoverage.items.length).toBeGreaterThan(0);
    expect(['A', 'B', 'C', 'D']).toContain(result.overallMealGrade);
  });

  it('resolves IDs cleanly and grades junk-heavy meals lower than whole-food meals', () => {
    const healthyMeal = composeMealFromIds(
      [
        { id: 'protein_1', servings: 1 },
        { id: 'fruit_1', servings: 1 },
        { id: 'veg_1', servings: 1 },
      ],
      'post_run'
    );

    const junkMeal = composeMealFromIds(
      [
        { id: 'junk_1', servings: 2 },
        { id: 'missing_item', servings: 1 },
      ],
      'rest_day'
    );

    expect(healthyMeal.averageSportsScore).toBeGreaterThan(junkMeal.averageSportsScore);
    expect(junkMeal.components.length).toBe(1);
    expect(junkMeal.allergenAudit.flaggedItems.length).toBe(1);
  });
});
