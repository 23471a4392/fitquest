import { auditFoodListAllergens, type AllergenAuditReport } from './allergens';
import { analyzeMealInteractions, type MealInteractionReport } from './foodInteractions';
import { computeMealGlycemicProfile, type MealGlycemicSummary, type TimingWindow } from './glycemicPlanner';
import { analyzeElectrolyteBalance, type ElectrolyteBalanceReport } from './hydrationElectrolytes';
import { computeMicronutrientCoverage, type MicronutrientCoverageReport } from './micronutrients';
import { getFoodById, type UniversalFoodItem } from './nutritionDatabase';

export interface MealComponentInput {
  item: UniversalFoodItem;
  servings: number;
}

export interface ComposedMealAnalysis {
  components: MealComponentInput[];
  totals: {
    calories: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
    fiberGrams: number;
    sugarGrams: number;
    sodiumMg: number;
    potassiumMg: number;
    antioxidantORAC: number;
    micronutrients: Record<string, number>;
  };
  macroSplitPct: { proteinPct: number; carbsPct: number; fatPct: number };
  averageSportsScore: number;
  allergenAudit: AllergenAuditReport;
  interactions: MealInteractionReport;
  glycemicProfile: MealGlycemicSummary;
  electrolytes: ElectrolyteBalanceReport;
  micronutrientCoverage: MicronutrientCoverageReport;
  overallMealGrade: 'A' | 'B' | 'C' | 'D';
}

export function composeMealAnalysis(
  inputs: MealComponentInput[],
  timingWindow: TimingWindow = 'post_run'
): ComposedMealAnalysis {
  const valid = inputs.filter((entry) => Number.isFinite(entry.servings) && entry.servings > 0);
  const scaledItems: UniversalFoodItem[] = [];
  const micronutrients: Record<string, number> = {};

  let calories = 0;
  let proteinGrams = 0;
  let carbsGrams = 0;
  let fatGrams = 0;
  let fiberGrams = 0;
  let sugarGrams = 0;
  let sodiumMg = 0;
  let potassiumMg = 0;
  let antioxidantORAC = 0;
  let weightedScoreSum = 0;
  let totalServings = 0;

  for (const { item, servings } of valid) {
    calories += item.calories * servings;
    proteinGrams += item.proteinGrams * servings;
    carbsGrams += item.carbsGrams * servings;
    fatGrams += item.fatGrams * servings;
    fiberGrams += item.fiberGrams * servings;
    sugarGrams += (item.sugarGrams ?? 0) * servings;
    sodiumMg += item.sodiumMg * servings;
    potassiumMg += item.potassiumMg * servings;
    antioxidantORAC += (item.antioxidantORACValue ?? 0) * servings;
    weightedScoreSum += item.sportsNutritionScore * servings;
    totalServings += servings;

    if (item.micronutrients) {
      for (const [key, val] of Object.entries(item.micronutrients)) {
        if (Number.isFinite(val)) {
          micronutrients[key] = (micronutrients[key] ?? 0) + val * servings;
        }
      }
    }

    scaledItems.push({
      ...item,
      calories: item.calories * servings,
      proteinGrams: item.proteinGrams * servings,
      carbsGrams: item.carbsGrams * servings,
      fatGrams: item.fatGrams * servings,
      fiberGrams: item.fiberGrams * servings,
      sodiumMg: item.sodiumMg * servings,
      potassiumMg: item.potassiumMg * servings,
      glycemicLoad: (item.glycemicLoad ?? 0) * servings,
    });
  }

  const macroCalories = Math.max(1, proteinGrams * 4 + carbsGrams * 4 + fatGrams * 9);
  const proteinPct = Math.round(((proteinGrams * 4) / macroCalories) * 100);
  const carbsPct = Math.round(((carbsGrams * 4) / macroCalories) * 100);
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct);
  const averageSportsScore = totalServings > 0 ? Math.round(weightedScoreSum / totalServings) : 0;

  const foodNames = valid.map((e) => e.item.name);
  const allergenAudit = auditFoodListAllergens(foodNames);
  const interactions = analyzeMealInteractions(foodNames);
  const glycemicProfile = computeMealGlycemicProfile(scaledItems, timingWindow);
  const electrolytes = analyzeElectrolyteBalance(scaledItems);
  const micronutrientCoverage = computeMicronutrientCoverage(
    { sodiumMg, potassiumMg, micronutrients },
    0.33
  );

  const composite =
    averageSportsScore * 0.45 +
    glycemicProfile.suitabilityScore * 0.25 +
    Math.min(100, Math.max(0, 50 + interactions.netInteractionScore)) * 0.15 +
    micronutrientCoverage.overallScore * 0.15;

  const overallMealGrade: ComposedMealAnalysis['overallMealGrade'] =
    composite >= 82 ? 'A' : composite >= 68 ? 'B' : composite >= 52 ? 'C' : 'D';

  return {
    components: valid,
    totals: {
      calories: Math.round(calories),
      proteinGrams: Math.round(proteinGrams * 10) / 10,
      carbsGrams: Math.round(carbsGrams * 10) / 10,
      fatGrams: Math.round(fatGrams * 10) / 10,
      fiberGrams: Math.round(fiberGrams * 10) / 10,
      sugarGrams: Math.round(sugarGrams * 10) / 10,
      sodiumMg: Math.round(sodiumMg),
      potassiumMg: Math.round(potassiumMg),
      antioxidantORAC: Math.round(antioxidantORAC),
      micronutrients,
    },
    macroSplitPct: { proteinPct, carbsPct, fatPct },
    averageSportsScore,
    allergenAudit,
    interactions,
    glycemicProfile,
    electrolytes,
    micronutrientCoverage,
    overallMealGrade,
  };
}

export function composeMealFromIds(
  entries: Array<{ id: string; servings?: number }>,
  timingWindow: TimingWindow = 'post_run'
): ComposedMealAnalysis {
  const resolved: MealComponentInput[] = [];
  for (const entry of entries) {
    const item = getFoodById(entry.id);
    if (item) {
      resolved.push({ item, servings: entry.servings ?? 1 });
    }
  }
  return composeMealAnalysis(resolved, timingWindow);
}
