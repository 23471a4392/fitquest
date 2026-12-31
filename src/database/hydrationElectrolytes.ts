import { getFoodsByCategory, type UniversalFoodItem } from './nutritionDatabase';

export interface ElectrolyteBalanceReport {
  totalSodiumMg: number;
  totalPotassiumMg: number;
  potassiumToSodiumRatio: number;
  balanceStatus: 'optimal' | 'sodium_heavy' | 'low_electrolytes';
  guidance: string;
}

export interface RehydrationPlan {
  fluidLossMl: number;
  replacementTargetMl: number;
  sodiumTargetMg: number;
  potassiumTargetMg: number;
  hourlySipScheduleMl: number[];
  recommendedBeverages: UniversalFoodItem[];
}

export function analyzeElectrolyteBalance(items: UniversalFoodItem[]): ElectrolyteBalanceReport {
  let totalSodiumMg = 0;
  let totalPotassiumMg = 0;

  for (const item of items) {
    totalSodiumMg += Math.max(0, item.sodiumMg);
    totalPotassiumMg += Math.max(0, item.potassiumMg);
  }

  const ratio =
    totalSodiumMg > 0 ? Math.round((totalPotassiumMg / totalSodiumMg) * 100) / 100 : totalPotassiumMg > 0 ? 5 : 0;

  let balanceStatus: ElectrolyteBalanceReport['balanceStatus'] = 'optimal';
  let guidance = 'Electrolyte ratio is well balanced to sustain neuromuscular firing and plasma volume.';

  if (totalSodiumMg < 100 && totalPotassiumMg < 250) {
    balanceStatus = 'low_electrolytes';
    guidance = 'Electrolyte intake is minimal; add potassium-rich produce or a pinch of sodium around long runs.';
  } else if (totalSodiumMg > 800 && ratio < 0.8) {
    balanceStatus = 'sodium_heavy';
    guidance = 'Sodium strongly outweighs potassium. Counterbalance with avocado, banana, coconut water, or leafy greens.';
  }

  return {
    totalSodiumMg: Math.round(totalSodiumMg),
    totalPotassiumMg: Math.round(totalPotassiumMg),
    potassiumToSodiumRatio: ratio,
    balanceStatus,
    guidance,
  };
}

export function rankHydratingBeverages(limit = 8): UniversalFoodItem[] {
  const safeLimit = Math.max(1, Math.min(30, limit));
  const beverages = getFoodsByCategory('Beverages');

  return [...beverages]
    .sort((a, b) => {
      const scoreA = (a.hydrationIndex ?? 90) * 0.6 + a.sportsNutritionScore * 0.3 + Math.min(10, a.potassiumMg / 40);
      const scoreB = (b.hydrationIndex ?? 90) * 0.6 + b.sportsNutritionScore * 0.3 + Math.min(10, b.potassiumMg / 40);
      return scoreB - scoreA;
    })
    .slice(0, safeLimit);
}

export function buildPostRunRehydrationPlan(
  bodyWeightBeforeKg: number,
  bodyWeightAfterKg: number,
  sweatSodiumMgPerLiter = 900
): RehydrationPlan {
  const lossKg = Math.max(0, bodyWeightBeforeKg - bodyWeightAfterKg);
  const fluidLossMl = Math.round(lossKg * 1000);
  // ACSM guideline: replace 125-150% of acute sweat loss over 4 hours
  const replacementTargetMl = Math.round(fluidLossMl * 1.5);
  const sodiumTargetMg = Math.round((fluidLossMl / 1000) * Math.max(400, sweatSodiumMgPerLiter));
  const potassiumTargetMg = Math.round((fluidLossMl / 1000) * 320);

  const hourWeights = [0.4, 0.25, 0.2, 0.15];
  const hourlySipScheduleMl = hourWeights.map((w) => Math.round(replacementTargetMl * w));

  return {
    fluidLossMl,
    replacementTargetMl,
    sodiumTargetMg,
    potassiumTargetMg,
    hourlySipScheduleMl,
    recommendedBeverages: rankHydratingBeverages(4),
  };
}
