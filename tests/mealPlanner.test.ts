// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  generate7DayMealPlan,
  getWeeklyNutritionSummary,
} from '../src/recipes/mealPlanner';

describe('7-Day Rotating Meal Planner', () => {
  it('rotates varied recipes across the week instead of repeating one breakfast', () => {
    const plan = generate7DayMealPlan(2400);
    expect(plan.length).toBe(7);
    const summary = getWeeklyNutritionSummary(plan);
    expect(summary.uniqueRecipeCount).toBeGreaterThanOrEqual(5);
    expect(Math.abs(summary.averageDailyCalories - 2400)).toBeLessThanOrEqual(15);
    expect(plan[0].breakfast.id).not.toBe(plan[1].breakfast.id);
  });

  it('scales macros proportionally when targetCalories changes', () => {
    const light = getWeeklyNutritionSummary(generate7DayMealPlan(1800));
    const heavy = getWeeklyNutritionSummary(generate7DayMealPlan(3000));
    expect(heavy.averageDailyProtein).toBeGreaterThan(light.averageDailyProtein);
    expect(heavy.averageDailyCarbs).toBeGreaterThan(light.averageDailyCarbs);
  });
});
