// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  ATHLETIC_RECIPES,
  filterRecipesByMaxPrepTime,
  filterRecipesByTiming,
  getRecipeById,
  scaleRecipeServings,
  searchRecipes,
} from '../src/recipes/recipeDatabase';

describe('Expanded Athletic Recipe Database & Scaling', () => {
  it('stores 8 recipes spanning pre-run, post-run, recovery, and anytime categories', () => {
    expect(ATHLETIC_RECIPES.length).toBe(8);
    expect(filterRecipesByTiming('pre_run').length).toBeGreaterThanOrEqual(2);
    expect(filterRecipesByTiming('post_run').length).toBeGreaterThanOrEqual(3);
    expect(filterRecipesByMaxPrepTime(10).length).toBeGreaterThanOrEqual(3);
  });

  it('supports keyword + dietTag search and proportional serving scaling', () => {
    const veganHits = searchRecipes('', 'vegan');
    expect(veganHits.length).toBeGreaterThanOrEqual(2);
    expect(searchRecipes('salmon')[0]?.id).toBe('rec_2');

    const base = getRecipeById('rec_1')!;
    const doubled = scaleRecipeServings(base, 2);
    expect(doubled.calories).toBe(base.calories * 2);
    expect(doubled.proteinGrams).toBe(base.proteinGrams * 2);
  });
});
