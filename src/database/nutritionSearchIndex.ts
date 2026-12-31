import { isItemSafeForDiet } from './allergens';
import {
  ALL_CATALOG_ITEMS,
  ALL_NUTRITION_ITEMS,
  type UniversalFoodItem,
} from './nutritionDatabase';

export type NutritionSortOption =
  | 'score'
  | 'density'
  | 'protein'
  | 'calories_asc'
  | 'calories_desc'
  | 'fiber'
  | 'sodium_asc'
  | 'potassium';

export interface NutritionQueryFilter {
  query?: string;
  category?: string;
  healthyOnly?: boolean;
  includeSupplements?: boolean;
  minProteinGrams?: number;
  maxCalories?: number;
  maxSodiumMg?: number;
  maxGlycemicIndex?: number;
  dietRestrictions?: string[];
  recommendedTiming?: string;
  digestibilitySpeed?: 'fast' | 'moderate' | 'slow';
  organicOnly?: boolean;
  fuzzy?: boolean;
  sortBy?: NutritionSortOption;
  offset?: number;
  limit?: number;
}

export interface NutritionFacets {
  categories: Record<string, number>;
  timings: Record<string, number>;
  healthyCount: number;
  unhealthyCount: number;
  organicCount: number;
}

export interface NutritionQueryResult {
  items: UniversalFoodItem[];
  totalMatches: number;
  offset: number;
  limit: number;
  hasMore: boolean;
  facets: NutritionFacets;
}

export interface NutritionComparison {
  winner: UniversalFoodItem;
  proteinDelta: number;
  calorieDelta: number;
  scoreDelta: number;
  densityDelta: number;
  summary: string;
}

interface IndexedCatalog {
  source: UniversalFoodItem[];
  tokenIndex: Map<string, Set<number>>;
  searchText: string[];
}

let FOOD_INDEX: IndexedCatalog | null = null;
let FULL_INDEX: IndexedCatalog | null = null;

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
}

function buildIndex(source: UniversalFoodItem[]): IndexedCatalog {
  const tokenIndex = new Map<string, Set<number>>();
  const searchText: string[] = [];

  for (let i = 0; i < source.length; i++) {
    const item = source[i];
    const combined = `${item.name} ${item.category} ${item.recommendedTiming}`.toLowerCase();
    searchText.push(combined);

    const tokens = tokenize(combined);
    for (const token of tokens) {
      let bucket = tokenIndex.get(token);
      if (!bucket) {
        bucket = new Set<number>();
        tokenIndex.set(token, bucket);
      }
      bucket.add(i);
    }
  }

  return { source, tokenIndex, searchText };
}

function getIndex(includeSupplements: boolean): IndexedCatalog {
  if (includeSupplements) {
    if (!FULL_INDEX) FULL_INDEX = buildIndex(ALL_CATALOG_ITEMS);
    return FULL_INDEX;
  }
  if (!FOOD_INDEX) FOOD_INDEX = buildIndex(ALL_NUTRITION_ITEMS);
  return FOOD_INDEX;
}

function boundedLevenshtein(a: string, b: string, maxDist: number): number {
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (curr[j] < rowMin) rowMin = curr[j];
    }
    if (rowMin > maxDist) return maxDist + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

export function computeNutrientDensityScore(item: UniversalFoodItem): number {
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
    item.sportsNutritionScore * 0.25 -
    sodiumPenalty -
    fatPenalty -
    junkPenalty;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

function collectTokenMatches(index: IndexedCatalog, queryToken: string, fuzzy: boolean): Set<number> {
  const matches = new Set<number>();
  const maxDist = queryToken.length >= 6 ? 2 : queryToken.length >= 4 ? 1 : 0;

  for (const [indexedTok, idSet] of index.tokenIndex.entries()) {
    if (
      indexedTok.startsWith(queryToken) ||
      indexedTok.includes(queryToken) ||
      (fuzzy && maxDist > 0 && boundedLevenshtein(indexedTok, queryToken, maxDist) <= maxDist)
    ) {
      for (const idx of idSet) matches.add(idx);
    }
  }
  return matches;
}

function filterCandidates(filter: NutritionQueryFilter): UniversalFoodItem[] {
  const index = getIndex(Boolean(filter.includeSupplements));
  const rawQuery = (filter.query ?? '').toLowerCase().trim();
  const fuzzy = filter.fuzzy ?? false;
  let candidateIndices: number[];

  if (rawQuery.length >= 2) {
    const queryTokens = tokenize(rawQuery);
    if (queryTokens.length > 0) {
      let intersection: Set<number> | null = null;
      for (const qTok of queryTokens) {
        const tokenHits = collectTokenMatches(index, qTok, fuzzy);
        if (intersection === null) {
          intersection = tokenHits;
        } else {
          const next = new Set<number>();
          for (const idx of intersection) {
            if (tokenHits.has(idx)) next.add(idx);
          }
          intersection = next;
        }
        if (intersection.size === 0) break;
      }
      candidateIndices = intersection ? Array.from(intersection) : [];
    } else {
      candidateIndices = index.source.map((_, idx) => idx);
    }
  } else {
    candidateIndices = index.source.map((_, idx) => idx);
  }

  const results: UniversalFoodItem[] = [];
  for (const idx of candidateIndices) {
    const item = index.source[idx];
    if (rawQuery.length === 1 && !index.searchText[idx].includes(rawQuery)) {
      continue;
    }
    if (filter.category && filter.category !== 'all' && item.category.toLowerCase() !== filter.category.toLowerCase()) {
      continue;
    }
    if (filter.healthyOnly && !item.isHealthy) {
      continue;
    }
    if (filter.organicOnly && !item.isOrganicCertified) {
      continue;
    }
    if (filter.minProteinGrams !== undefined && item.proteinGrams < filter.minProteinGrams) {
      continue;
    }
    if (filter.maxCalories !== undefined && item.calories > filter.maxCalories) {
      continue;
    }
    if (filter.maxSodiumMg !== undefined && item.sodiumMg > filter.maxSodiumMg) {
      continue;
    }
    if (
      filter.maxGlycemicIndex !== undefined &&
      item.glycemicIndex !== undefined &&
      item.glycemicIndex > filter.maxGlycemicIndex
    ) {
      continue;
    }
    if (
      filter.recommendedTiming &&
      filter.recommendedTiming !== 'all' &&
      item.recommendedTiming.toLowerCase() !== filter.recommendedTiming.toLowerCase()
    ) {
      continue;
    }
    if (
      filter.digestibilitySpeed &&
      item.digestibilitySpeed &&
      item.digestibilitySpeed !== filter.digestibilitySpeed
    ) {
      continue;
    }
    if (filter.dietRestrictions && filter.dietRestrictions.length > 0) {
      if (!isItemSafeForDiet(item.name, filter.dietRestrictions)) {
        continue;
      }
    }
    results.push(item);
  }

  const sortBy = filter.sortBy ?? 'score';
  const densityCache = sortBy === 'density' ? new Map<string, number>() : null;
  const getDensity = (item: UniversalFoodItem) => {
    if (!densityCache) return computeNutrientDensityScore(item);
    let score = densityCache.get(item.id);
    if (score === undefined) {
      score = computeNutrientDensityScore(item);
      densityCache.set(item.id, score);
    }
    return score;
  };

  results.sort((a, b) => {
    switch (sortBy) {
      case 'density':
        return getDensity(b) - getDensity(a) || b.sportsNutritionScore - a.sportsNutritionScore;
      case 'protein':
        return b.proteinGrams - a.proteinGrams || b.sportsNutritionScore - a.sportsNutritionScore;
      case 'calories_asc':
        return a.calories - b.calories || b.sportsNutritionScore - a.sportsNutritionScore;
      case 'calories_desc':
        return b.calories - a.calories || b.sportsNutritionScore - a.sportsNutritionScore;
      case 'fiber':
        return b.fiberGrams - a.fiberGrams || b.sportsNutritionScore - a.sportsNutritionScore;
      case 'sodium_asc':
        return a.sodiumMg - b.sodiumMg || b.sportsNutritionScore - a.sportsNutritionScore;
      case 'potassium':
        return b.potassiumMg - a.potassiumMg || b.sportsNutritionScore - a.sportsNutritionScore;
      case 'score':
      default:
        return b.sportsNutritionScore - a.sportsNutritionScore;
    }
  });

  return results;
}

export function getNutritionFacets(items: UniversalFoodItem[]): NutritionFacets {
  const categories: Record<string, number> = {};
  const timings: Record<string, number> = {};
  let healthyCount = 0;
  let organicCount = 0;

  for (const item of items) {
    categories[item.category] = (categories[item.category] ?? 0) + 1;
    timings[item.recommendedTiming] = (timings[item.recommendedTiming] ?? 0) + 1;
    if (item.isHealthy) healthyCount += 1;
    if (item.isOrganicCertified) organicCount += 1;
  }

  return {
    categories,
    timings,
    healthyCount,
    unhealthyCount: items.length - healthyCount,
    organicCount,
  };
}

export function queryNutritionDatabase(filter: NutritionQueryFilter = {}): UniversalFoodItem[] {
  const limit = Math.max(1, Math.min(100, filter.limit ?? 24));
  const offset = Math.max(0, Math.floor(filter.offset ?? 0));
  return filterCandidates(filter).slice(offset, offset + limit);
}

export function queryNutritionWithMeta(filter: NutritionQueryFilter = {}): NutritionQueryResult {
  const limit = Math.max(1, Math.min(100, filter.limit ?? 24));
  const offset = Math.max(0, Math.floor(filter.offset ?? 0));
  const allMatches = filterCandidates(filter);
  const items = allMatches.slice(offset, offset + limit);

  return {
    items,
    totalMatches: allMatches.length,
    offset,
    limit,
    hasMore: offset + items.length < allMatches.length,
    facets: getNutritionFacets(allMatches),
  };
}

export function compareFoodsHeadToHead(foodA: UniversalFoodItem, foodB: UniversalFoodItem): NutritionComparison {
  const densityA = computeNutrientDensityScore(foodA);
  const densityB = computeNutrientDensityScore(foodB);
  const totalA = densityA + foodA.sportsNutritionScore;
  const totalB = densityB + foodB.sportsNutritionScore;
  const winner = totalA >= totalB ? foodA : foodB;
  const loser = winner === foodA ? foodB : foodA;
  const winnerDensity = winner === foodA ? densityA : densityB;
  const loserDensity = winner === foodA ? densityB : densityA;

  return {
    winner,
    proteinDelta: Math.round((winner.proteinGrams - loser.proteinGrams) * 10) / 10,
    calorieDelta: Math.round(winner.calories - loser.calories),
    scoreDelta: Math.round(winner.sportsNutritionScore - loser.sportsNutritionScore),
    densityDelta: Math.round(winnerDensity - loserDensity),
    summary: `${winner.name} outperforms ${loser.name} in overall athletic fueling and nutrient density.`,
  };
}
