import { ATHLETIC_RECIPES, type Recipe } from './recipeDatabase';

export interface DailyMealPlan {
  dayName: string;
  breakfast: Recipe;
  lunch: Recipe;
  dinner: Recipe;
  snack: Recipe;
  totalCalories: number;
  totalProteinGrams: number;
  totalCarbsGrams: number;
  totalFatGrams: number;
  calorieDeltaFromTarget?: number;
}

export interface WeeklyNutritionSummary {
  averageDailyCalories: number;
  averageDailyProtein: number;
  averageDailyCarbs: number;
  averageDailyFat: number;
  uniqueRecipeCount: number;
}

function pick(pool: Recipe[], index: number, fallback: Recipe): Recipe {
  return pool.length > 0 ? pool[index % pool.length] : fallback;
}

export function generate7DayMealPlan(targetCalories = 2200): DailyMealPlan[] {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const defaultRecipe = ATHLETIC_RECIPES[0];

  const breakfasts = ATHLETIC_RECIPES.filter((r) => r.category === 'breakfast');
  const lunches = ATHLETIC_RECIPES.filter((r) => r.category === 'lunch');
  const dinners = ATHLETIC_RECIPES.filter((r) => r.category === 'dinner' || r.category === 'lunch');
  const snacks = ATHLETIC_RECIPES.filter((r) => r.category === 'snack' || r.category === 'smoothie');

  return days.map((day, idx) => {
    const breakfast = pick(breakfasts, idx, defaultRecipe);
    const lunch = pick(lunches, idx, defaultRecipe);
    const dinner = pick(dinners, idx + 1, defaultRecipe);
    const snack = pick(snacks, idx, defaultRecipe);

    const rawCalories = breakfast.calories + lunch.calories + dinner.calories + snack.calories;
    const rawProtein = breakfast.proteinGrams + lunch.proteinGrams + dinner.proteinGrams + snack.proteinGrams;
    const rawCarbs = breakfast.carbsGrams + lunch.carbsGrams + dinner.carbsGrams + snack.carbsGrams;
    const rawFat = breakfast.fatGrams + lunch.fatGrams + dinner.fatGrams + snack.fatGrams;

    const safeTarget = Number.isFinite(targetCalories) && targetCalories > 800 ? targetCalories : rawCalories;
    const portionScale = rawCalories > 0 ? safeTarget / rawCalories : 1;

    const totalCalories = Math.round(rawCalories * portionScale);
    const totalProteinGrams = Math.round(rawProtein * portionScale);
    const totalCarbsGrams = Math.round(rawCarbs * portionScale);
    const totalFatGrams = Math.round(rawFat * portionScale);

    return {
      dayName: day,
      breakfast,
      lunch,
      dinner,
      snack,
      totalCalories,
      totalProteinGrams,
      totalCarbsGrams,
      totalFatGrams,
      calorieDeltaFromTarget: totalCalories - Math.round(safeTarget),
    };
  });
}

export function getWeeklyNutritionSummary(plan: DailyMealPlan[]): WeeklyNutritionSummary {
  if (plan.length === 0) {
    return {
      averageDailyCalories: 0,
      averageDailyProtein: 0,
      averageDailyCarbs: 0,
      averageDailyFat: 0,
      uniqueRecipeCount: 0,
    };
  }
  const uniqueIds = new Set<string>();
  let cal = 0;
  let pro = 0;
  let carb = 0;
  let fat = 0;

  for (const day of plan) {
    uniqueIds.add(day.breakfast.id);
    uniqueIds.add(day.lunch.id);
    uniqueIds.add(day.dinner.id);
    uniqueIds.add(day.snack.id);
    cal += day.totalCalories;
    pro += day.totalProteinGrams;
    carb += day.totalCarbsGrams;
    fat += day.totalFatGrams;
  }

  return {
    averageDailyCalories: Math.round(cal / plan.length),
    averageDailyProtein: Math.round(pro / plan.length),
    averageDailyCarbs: Math.round(carb / plan.length),
    averageDailyFat: Math.round(fat / plan.length),
    uniqueRecipeCount: uniqueIds.size,
  };
}
