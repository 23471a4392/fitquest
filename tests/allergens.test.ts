// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  ALLERGEN_CATALOG,
  auditFoodListAllergens,
  detectAllergens,
  filterSafeFoods,
  getSafeSubstitutes,
  isItemSafeForDiet,
} from '../src/database/allergens';

describe('Expanded Allergen Detection & Safe Substitutes', () => {
  it('detects all 8 allergen groups case-insensitively', () => {
    expect(ALLERGEN_CATALOG.length).toBe(8);
    expect(detectAllergens('whole wheat sourdough bread')).toContain('gluten');
    expect(detectAllergens('Whey protein milkshake')).toContain('lactose');
    expect(detectAllergens('Organic edamame tofu')).toContain('soy');
    expect(detectAllergens('Roasted almond nut butter')).toContain('nuts');
    expect(detectAllergens('Spinach egg omelette')).toContain('eggs');
    expect(detectAllergens('Wild Alaskan salmon')).toContain('seafood');
    expect(detectAllergens('Lemon tahini dressing')).toContain('sesame');
    expect(detectAllergens('Golden raisin mix')).toContain('sulfites');
  });

  it('enforces vegan, vegetarian, nut-free, and dairy-free restrictions accurately', () => {
    expect(isItemSafeForDiet('Raw Wildflower Honey', ['vegan'])).toBe(false);
    expect(isItemSafeForDiet('Raw Wildflower Honey', ['vegetarian'])).toBe(true);
    expect(isItemSafeForDiet('Turkey Breast Slices', ['vegetarian'])).toBe(false);
    expect(isItemSafeForDiet('Clarified Ghee', ['dairy-free'])).toBe(false);
    expect(isItemSafeForDiet('Almond Butter Toast', ['nut-free'])).toBe(false);
    expect(isItemSafeForDiet('Quinoa Avocado Bowl', ['vegan', 'gluten-free', 'nut-free'])).toBe(true);
  });

  it('filters lists, returns athletic substitutes, and builds allergen audit reports', () => {
    const filtered = filterSafeFoods(
      [{ name: 'Chicken Wrap' }, { name: 'Quinoa Salad' }, { name: 'Cheese Pizza' }],
      ['vegan', 'gluten-free']
    );
    expect(filtered).toEqual([{ name: 'Quinoa Salad' }]);

    expect(getSafeSubstitutes('gluten').length).toBeGreaterThan(0);
    expect(getSafeSubstitutes('unknown')).toEqual([]);

    const report = auditFoodListAllergens(['Apple', 'Peanut Butter Toast', 'Grilled Salmon']);
    expect(report.checkedItems).toBe(3);
    expect(report.isFullySafe).toBe(false);
    expect(report.flaggedItems.length).toBe(2);
    expect(report.uniqueAllergens).toEqual(expect.arrayContaining(['nuts', 'seafood']));
  });
});
