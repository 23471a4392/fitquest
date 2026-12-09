import { isItemSafeForDiet } from './allergens';
import { ALL_NUTRITION_ITEMS, type UniversalFoodItem } from './nutritionDatabase';

export interface NutritionQueryFilter {
  query?: string;
  category?: string;
  healthyOnly?: boolean;
  minProteinGrams?: number;
  maxCalories?: number;
  maxSodiumMg?: number;
  dietRestrictions?: string[];
  recommendedTiming?: string;
  limit?: number;
}

export interface NutritionComparison {
  winner: UniversalFoodItem;
  proteinDelta: number;
  calorieDelta: number;
  scoreDelta: number;
  summary: string;
}

const TOKEN_INDEX = new Map<string, Set<number>>();

function ensureIndexBuilt(): void {
  if (TOKEN_INDEX.size > 0) return;

  for (let i = 0; i < ALL_NUTRITION_ITEMS.length; i++) {
    const item = ALL_NUTRITION_ITEMS[i];
    const tokens = `${item.name} ${item.category} ${item.recommendedTiming}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2);

    for (const token of tokens) {
      let bucket = TOKEN_INDEX.get(token);
      if (!bucket) {
        bucket = new Set<number>();
        TOKEN_INDEX.set(token, bucket);
      }
      bucket.add(i);
    }
  }
}

export function computeNutrientDensityScore(item: UniversalFoodItem): number {
  // Normalize nutrient benefits per 100 kcal (true calorie-adjusted nutrient density)
  const kcalFactor = 100 / Math.max(25, item.calories);
  const proteinDensity = Math.min(25, item.proteinGrams * kcalFactor * 1.4);
  const fiberDensity = Math.min(25, item.fiberGrams * kcalFactor * 3.5);
  const potassiumDensity = Math.min(20, (item.potassiumMg * kcalFactor) / 25);
  const sodiumPenalty = item.sodiumMg > 300 ? Math.min(30, (item.sodiumMg - 300) / 30) : 0;
  const fatPenalty = item.fatGrams > 15 && !item.isHealthy ? Math.min(20, item.fatGrams * 0.5) : 0;
  const junkPenalty = item.isHealthy ? 0 : 35;

  const raw =
    35 +
    proteinDensity +
    fiberDensity +
    potassiumDensity +
    (item.sportsNutritionScore * 0.25) -
    sodiumPenalty -
    fatPenalty -
    junkPenalty;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function queryNutritionDatabase(filter: NutritionQueryFilter = {}): UniversalFoodItem[] {
  ensureIndexBuilt();
  const limit = Math.max(1, Math.min(100, filter.limit ?? 24));
  const rawQuery = (filter.query ?? '').toLowerCase().trim();

  let candidates: UniversalFoodItem[] = ALL_NUTRITION_ITEMS;

  if (rawQuery.length >= 2) {
    const queryTokens = rawQuery.split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
    if (queryTokens.length > 0) {
      const candidateIndices = new Set<number>();
      for (const qTok of queryTokens) {
        for (const [indexedTok, idSet] of TOKEN_INDEX.entries()) {
          if (indexedTok.startsWith(qTok) || indexedTok.includes(qTok)) {
            for (const idx of idSet) candidateIndices.add(idx);
          }
        }
      }
      candidates = Array.from(candidateIndices).map((idx) => ALL_NUTRITION_ITEMS[idx]);
    }
  }

  const results = candidates.filter((item) => {
    if (rawQuery && !item.name.toLowerCase().includes(rawQuery) && !item.category.toLowerCase().includes(rawQuery)) {
      return false;
    }
    if (filter.category && filter.category !== 'all' && item.category.toLowerCase() !== filter.category.toLowerCase()) {
      return false;
    }
    if (filter.healthyOnly && !item.isHealthy) {
      return false;
    }
    if (filter.minProteinGrams !== undefined && item.proteinGrams < filter.minProteinGrams) {
      return false;
    }
    if (filter.maxCalories !== undefined && item.calories > filter.maxCalories) {
      return false;
    }
    if (filter.maxSodiumMg !== undefined && item.sodiumMg > filter.maxSodiumMg) {
      return false;
    }
    if (filter.recommendedTiming && filter.recommendedTiming !== 'all' && item.recommendedTiming !== filter.recommendedTiming) {
      return false;
    }
    if (filter.dietRestrictions && filter.dietRestrictions.length > 0) {
      if (!isItemSafeForDiet(item.name, filter.dietRestrictions)) {
        return false;
      }
    }
    return true;
  });

  results.sort((a, b) => b.sportsNutritionScore - a.sportsNutritionScore);
  return results.slice(0, limit);
}

export function compareFoodsHeadToHead(foodA: UniversalFoodItem, foodB: UniversalFoodItem): NutritionComparison {
  const scoreA = computeNutrientDensityScore(foodA) + foodA.sportsNutritionScore;
  const scoreB = computeNutrientDensityScore(foodB) + foodB.sportsNutritionScore;
  const winner = scoreA >= scoreB ? foodA : foodB;
  const loser = winner === foodA ? foodB : foodA;

  return {
    winner,
    proteinDelta: Math.round((winner.proteinGrams - loser.proteinGrams) * 10) / 10,
    calorieDelta: Math.round(winner.calories - loser.calories),
    scoreDelta: Math.round(winner.sportsNutritionScore - loser.sportsNutritionScore),
    summary: `${winner.name} outperforms ${loser.name} in overall athletic fueling and nutrient density.`,
  };
}
