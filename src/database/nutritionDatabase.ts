import { COMPREHENSIVE_FRUITS } from './fruits';
import { COMPREHENSIVE_VEGETABLES } from './vegetables';
import { COMPREHENSIVE_PROTEINS } from './proteins';
import { COMPREHENSIVE_GRAINS } from './grains';
import { COMPREHENSIVE_JUNK_FOODS } from './junkFoods';
import { COMPREHENSIVE_BEVERAGES } from './beverages';
import { COMPREHENSIVE_SUPPLEMENTS } from './supplements';

export * from './fruits';
export * from './vegetables';
export * from './proteins';
export * from './grains';
export * from './junkFoods';
export * from './beverages';
export * from './supplements';
export * from './micronutrients';
export * from './foodInteractions';
export * from './sportsFueling';
export * from './allergens';

export interface UniversalFoodItem {
  id: string;
  name: string;
  category: string;
  emoji: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  sodiumMg: number;
  potassiumMg: number;
  sportsNutritionScore: number;
  recommendedTiming: string;
  isHealthy: boolean;
  servingSizeGrams?: number;
  sugarGrams?: number;
  glycemicIndex?: number;
  glycemicLoad?: number;
  digestibilitySpeed?: 'fast' | 'moderate' | 'slow';
  hydrationIndex?: number;
  satietyIndex?: number;
  antioxidantORACValue?: number;
  isOrganicCertified?: boolean;
  micronutrients?: Record<string, number>;
}

interface RawCatalogEntry {
  id: string;
  name: string;
  emoji: string;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  sodiumMg: number;
  potassiumMg: number;
  sportsNutritionScore: number;
  recommendedTiming: string;
  servingSizeGrams: number;
  sugarGrams: number;
  glycemicIndex: number;
  glycemicLoad: number;
  digestibilitySpeed: 'fast' | 'moderate' | 'slow';
  hydrationIndex: number;
  satietyIndex: number;
  antioxidantORACValue: number;
  isOrganicCertified: boolean;
  micronutrients: Record<string, number>;
}

function mapCatalogEntry(
  raw: RawCatalogEntry,
  category: string,
  isHealthy: boolean,
  timingOverride?: string
): UniversalFoodItem {
  return {
    id: raw.id,
    name: raw.name,
    category,
    emoji: raw.emoji,
    calories: raw.calories,
    proteinGrams: raw.proteinGrams,
    carbsGrams: raw.carbsGrams,
    fatGrams: raw.fatGrams,
    fiberGrams: raw.fiberGrams,
    sodiumMg: raw.sodiumMg,
    potassiumMg: raw.potassiumMg,
    sportsNutritionScore: raw.sportsNutritionScore,
    recommendedTiming: timingOverride ?? raw.recommendedTiming,
    isHealthy,
    servingSizeGrams: raw.servingSizeGrams,
    sugarGrams: raw.sugarGrams,
    glycemicIndex: raw.glycemicIndex,
    glycemicLoad: raw.glycemicLoad,
    digestibilitySpeed: raw.digestibilitySpeed,
    hydrationIndex: raw.hydrationIndex,
    satietyIndex: raw.satietyIndex,
    antioxidantORACValue: raw.antioxidantORACValue,
    isOrganicCertified: raw.isOrganicCertified,
    micronutrients: raw.micronutrients as Record<string, number>,
  };
}

export const ALL_NUTRITION_ITEMS: UniversalFoodItem[] = [
  ...COMPREHENSIVE_FRUITS.map((f) => mapCatalogEntry(f as unknown as RawCatalogEntry, 'Fruits', true)),
  ...COMPREHENSIVE_VEGETABLES.map((v) => mapCatalogEntry(v as unknown as RawCatalogEntry, 'Vegetables', true)),
  ...COMPREHENSIVE_PROTEINS.map((p) => mapCatalogEntry(p as unknown as RawCatalogEntry, 'Proteins', true)),
  ...COMPREHENSIVE_GRAINS.map((g) => mapCatalogEntry(g as unknown as RawCatalogEntry, 'Grains', true)),
  ...COMPREHENSIVE_JUNK_FOODS.map((j) => mapCatalogEntry(j as unknown as RawCatalogEntry, 'Junk Food', false, 'avoid')),
  ...COMPREHENSIVE_BEVERAGES.map((b) => mapCatalogEntry(b as unknown as RawCatalogEntry, 'Beverages', true)),
];

export const ALL_SUPPLEMENT_ITEMS: UniversalFoodItem[] = COMPREHENSIVE_SUPPLEMENTS.map((s) =>
  mapCatalogEntry(s as unknown as RawCatalogEntry, 'Supplements', true)
);

export const ALL_CATALOG_ITEMS: UniversalFoodItem[] = [
  ...ALL_NUTRITION_ITEMS,
  ...ALL_SUPPLEMENT_ITEMS,
];

const FOOD_BY_ID_MAP = new Map<string, UniversalFoodItem>(
  ALL_CATALOG_ITEMS.map((item) => [item.id, item])
);

export interface NutritionCatalogStats {
  totalFoods: number;
  totalSupplements: number;
  totalCatalogEntries: number;
  healthyCount: number;
  unhealthyCount: number;
  organicCount: number;
  averageCalories: number;
  averageProteinGrams: number;
  averageSportsScore: number;
  categoryCounts: Record<string, number>;
}

export function getFoodById(id: string): UniversalFoodItem | undefined {
  return FOOD_BY_ID_MAP.get(id.trim());
}

export function getFoodsByIds(ids: string[]): UniversalFoodItem[] {
  const seen = new Set<string>();
  const resolved: UniversalFoodItem[] = [];
  for (const rawId of ids) {
    const id = rawId.trim();
    if (!id || seen.has(id)) continue;
    const item = FOOD_BY_ID_MAP.get(id);
    if (item) {
      seen.add(id);
      resolved.push(item);
    }
  }
  return resolved;
}

export function getNutritionCatalogStats(includeSupplements = false): NutritionCatalogStats {
  const items = includeSupplements ? ALL_CATALOG_ITEMS : ALL_NUTRITION_ITEMS;
  const categoryCounts: Record<string, number> = {};
  let healthyCount = 0;
  let organicCount = 0;
  let totalCalories = 0;
  let totalProtein = 0;
  let totalScore = 0;

  for (const item of items) {
    categoryCounts[item.category] = (categoryCounts[item.category] ?? 0) + 1;
    if (item.isHealthy) healthyCount += 1;
    if (item.isOrganicCertified) organicCount += 1;
    totalCalories += item.calories;
    totalProtein += item.proteinGrams;
    totalScore += item.sportsNutritionScore;
  }

  const denom = Math.max(1, items.length);
  return {
    totalFoods: ALL_NUTRITION_ITEMS.length,
    totalSupplements: ALL_SUPPLEMENT_ITEMS.length,
    totalCatalogEntries: ALL_CATALOG_ITEMS.length,
    healthyCount,
    unhealthyCount: items.length - healthyCount,
    organicCount,
    averageCalories: Math.round((totalCalories / denom) * 10) / 10,
    averageProteinGrams: Math.round((totalProtein / denom) * 10) / 10,
    averageSportsScore: Math.round((totalScore / denom) * 10) / 10,
    categoryCounts,
  };
}

export function searchFoods(query: string, maxResults = 20): UniversalFoodItem[] {
  const safeLimit = Math.max(0, Math.floor(maxResults));
  if (safeLimit === 0) return [];
  const q = query.toLowerCase().trim();
  if (!q) return ALL_NUTRITION_ITEMS.slice(0, safeLimit);
  return ALL_NUTRITION_ITEMS.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.recommendedTiming.toLowerCase().includes(q)
  ).slice(0, safeLimit);
}

export function getFoodsByCategory(category: string): UniversalFoodItem[] {
  const normalized = category.toLowerCase().trim();
  const source = normalized === 'supplements' ? ALL_SUPPLEMENT_ITEMS : ALL_NUTRITION_ITEMS;
  return source.filter((item) => item.category.toLowerCase() === normalized);
}
