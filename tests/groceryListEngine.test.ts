// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  filterOutPantryItems,
  generateGroceryListFromRecipes,
  generateWeeklyGroceryList,
} from '../src/recipes/groceryListEngine';
import { ATHLETIC_RECIPES } from '../src/recipes/recipeDatabase';

describe('Dynamic Grocery List Engine', () => {
  it('categorizes and consolidates duplicate ingredients from selected recipes', () => {
    const list = generateGroceryListFromRecipes([ATHLETIC_RECIPES[0], ATHLETIC_RECIPES[0], ATHLETIC_RECIPES[1]]);
    expect(list.proteinAndMeat.some((i) => i.toLowerCase().includes('salmon'))).toBe(true);
    expect(list.bulkGrainsAndPantry.some((i) => i.includes('(x2)'))).toBe(true);
    expect(list.produce.length).toBeGreaterThan(0);
  });

  it('filters out pantry items already owned by the athlete', () => {
    const base = generateWeeklyGroceryList();
    const filtered = filterOutPantryItems(base, ['olive oil', 'rolled oats']);
    expect(filtered.bulkGrainsAndPantry.some((i) => i.toLowerCase().includes('olive oil'))).toBe(false);
    expect(filtered.bulkGrainsAndPantry.some((i) => i.toLowerCase().includes('rolled oats'))).toBe(false);
    expect(filtered.produce.length).toBe(base.produce.length);
  });
});
