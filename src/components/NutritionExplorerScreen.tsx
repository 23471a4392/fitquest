import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Flame,
  Scale,
  Search,
  ShieldAlert,
  Sparkles,
  Utensils,
} from 'lucide-react';
import type { UniversalFoodItem } from '../database/nutritionDatabase';
import {
  compareFoodsHeadToHead,
  computeNutrientDensityScore,
  queryNutritionWithMeta,
  type NutritionSortOption,
} from '../database/nutritionSearchIndex';
import { detectAllergens, getSafeSubstitutes } from '../database/allergens';
import { analyzeMealInteractions } from '../database/foodInteractions';

interface NutritionExplorerScreenProps {
  onBack: () => void;
  onPlayNow: () => void;
}

const CATEGORY_OPTIONS = [
  'All',
  'Fruits',
  'Vegetables',
  'Proteins',
  'Grains',
  'Hydration',
  'Junk Food',
  'Supplements',
];

const DIET_RESTRICTION_OPTIONS = [
  { id: 'vegan', label: 'Vegan' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'gluten-free', label: 'Gluten-Free' },
  { id: 'dairy-free', label: 'Dairy-Free' },
  { id: 'nut-free', label: 'Nut-Free' },
];

const PAGE_SIZE = 12;

export const NutritionExplorerScreen: React.FC<NutritionExplorerScreenProps> = ({
  onBack,
  onPlayNow,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [healthyOnly, setHealthyOnly] = useState(false);
  const [includeSupplements, setIncludeSupplements] = useState(true);
  const [fuzzy, setFuzzy] = useState(true);
  const [sortBy, setSortBy] = useState<NutritionSortOption>('density');
  const [restrictions, setRestrictions] = useState<string[]>([]);
  const [offset, setOffset] = useState(0);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const result = useMemo(() => {
    return queryNutritionWithMeta({
      query: query.trim() || undefined,
      category: category === 'All' ? undefined : category,
      healthyOnly: healthyOnly ? true : undefined,
      includeSupplements,
      dietRestrictions: restrictions.length > 0 ? restrictions : undefined,
      fuzzy,
      sortBy,
      offset,
      limit: PAGE_SIZE,
    });
  }, [query, category, healthyOnly, includeSupplements, restrictions, fuzzy, sortBy, offset]);

  const compareItems = useMemo(() => {
    if (compareIds.length === 0) return [];
    const pool = queryNutritionWithMeta({ includeSupplements: true, limit: 10000 }).items;
    return compareIds
      .map((id) => pool.find((item) => item.id === id))
      .filter((item): item is UniversalFoodItem => Boolean(item));
  }, [compareIds]);

  const comparison = useMemo(() => {
    if (compareItems.length < 2) return null;
    return compareFoodsHeadToHead(compareItems[0], compareItems[1]);
  }, [compareItems]);

  const mealInteractions = useMemo(() => {
    if (compareItems.length < 2) return null;
    return analyzeMealInteractions(compareItems.map((i) => i.name));
  }, [compareItems]);

  const toggleRestriction = (id: string) => {
    setOffset(0);
    setRestrictions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCompareItem = (item: UniversalFoodItem) => {
    setCompareIds((prev) => {
      if (prev.includes(item.id)) return prev.filter((id) => id !== item.id);
      if (prev.length >= 2) return [prev[1], item.id];
      return [...prev, item.id];
    });
  };

  return (
    <div className="w-full max-w-6xl mx-auto my-6 px-4 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Menu"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 hover:border-lime-400/50 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
              <Utensils className="w-7 h-7 text-lime-400" />
              Nutrition Database Explorer
            </h1>
            <p className="text-sm text-slate-400">
              Search foods & sports supplements, filter allergens, and compare nutrient density head-to-head
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onPlayNow}
          className="px-4 py-2.5 rounded-xl bg-lime-400 text-slate-950 font-bold hover:bg-lime-300 transition flex items-center gap-2"
        >
          <Flame className="w-4 h-4" />
          Start Run
        </button>
      </div>

      {/* Search & Controls */}
      <div className="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOffset(0);
              }}
              aria-label="Search nutrition catalog"
              placeholder="Search foods, proteins, fruits, timing (e.g. grilled chicken, pre-run)..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-lime-400"
            />
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Sort nutrition items by"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as NutritionSortOption);
                setOffset(0);
              }}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:border-lime-400"
            >
              <option value="density">Sort: Nutrient Density</option>
              <option value="protein">Sort: Highest Protein</option>
              <option value="calories_asc">Sort: Lowest Calories</option>
              <option value="sodium_asc">Sort: Lowest Sodium</option>
              <option value="hydration">Sort: Hydration Index</option>
            </select>
          </div>

          <div className="md:col-span-3 flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                setHealthyOnly((v) => !v);
                setOffset(0);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                healthyOnly
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-slate-950 border-slate-700 text-slate-300'
              }`}
            >
              Healthy Only
            </button>
            <button
              type="button"
              onClick={() => {
                setIncludeSupplements((v) => !v);
                setOffset(0);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                includeSupplements
                  ? 'bg-lime-500/20 border-lime-400 text-lime-300'
                  : 'bg-slate-950 border-slate-700 text-slate-300'
              }`}
            >
              Supplements
            </button>
            <button
              type="button"
              onClick={() => {
                setFuzzy((v) => !v);
                setOffset(0);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                fuzzy
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-950 border-slate-700 text-slate-300'
              }`}
            >
              Fuzzy Search
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setOffset(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                category === cat
                  ? 'bg-lime-400 text-slate-950 border-lime-300'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Diet & Allergen Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
            Dietary Filters:
          </span>
          {DIET_RESTRICTION_OPTIONS.map((opt) => {
            const active = restrictions.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => toggleRestriction(opt.id)}
                aria-pressed={active}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                  active
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-slate-950 border-slate-700 text-slate-400 hover:text-slate-200'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
          <span className="ml-auto text-xs text-slate-400">
            Matches: <strong className="text-lime-300">{result.totalMatches}</strong> (Healthy:{' '}
            {result.facets.healthyCount}, Caution: {result.facets.unhealthyCount})
          </span>
        </div>
      </div>

      {/* Head-to-Head Comparison Drawer */}
      {compareItems.length > 0 && (
        <div className="rounded-2xl bg-slate-900/90 border border-lime-500/40 p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-lime-400" />
              Head-to-Head Nutrient Comparison ({compareItems.length}/2 selected)
            </h2>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded-lg bg-slate-800"
            >
              Clear Compare
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {compareItems.map((item) => {
              const density = computeNutrientDensityScore(item);
              const allergens = detectAllergens(item.name);
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">
                      {item.emoji} {item.name}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-lime-500/20 text-lime-300">
                      Density {density}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {item.calories} kcal • P {item.proteinGrams}g • C {item.carbsGrams}g • F{' '}
                    {item.fatGrams}g • GI {item.glycemicIndex}
                  </p>
                  {allergens.length > 0 && (
                    <p className="text-xs text-amber-300 flex items-center gap-1">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Allergens: {allergens.join(', ')} — Try:{' '}
                      {getSafeSubstitutes(allergens[0]).slice(0, 2).join(' / ')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {comparison && (
            <div className="rounded-xl bg-emerald-950/40 border border-emerald-500/30 p-3 flex flex-col gap-1 text-xs text-slate-200">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                Winner: {comparison.winner.name} (Density delta: +{Math.abs(comparison.densityDelta).toFixed(1)} pts)
              </div>
              {mealInteractions && (
                <div className="text-slate-300">
                  Pairing Interaction Score:{' '}
                  <strong className={mealInteractions.netInteractionScore >= 0 ? 'text-lime-300' : 'text-amber-300'}>
                    {mealInteractions.netInteractionScore >= 0 ? '+' : ''}
                    {mealInteractions.netInteractionScore}
                  </strong>{' '}
                  ({mealInteractions.synergies.length} synergies, {mealInteractions.inhibitions.length} inhibitions)
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Results Grid */}
      {result.items.length === 0 ? (
        <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-8 text-center text-slate-400">
          No nutrition items match your current filters. Try clearing a dietary filter or search query.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {result.items.map((item) => {
            const isSelected = compareIds.includes(item.id);
            const density = computeNutrientDensityScore(item);
            const allergens = detectAllergens(item.name);

            return (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col justify-between gap-3 hover:border-lime-500/40 transition"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xl mr-1.5" aria-hidden="true">
                        {item.emoji}
                      </span>
                      <span className="font-bold text-white">{item.name}</span>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.category} • {item.recommendedTiming}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                        item.isHealthy
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      Density {density}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-center text-xs bg-slate-950/80 rounded-xl p-2 border border-slate-800/80">
                    <div>
                      <div className="text-slate-400">kcal</div>
                      <div className="font-bold text-white">{item.calories}</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Protein</div>
                      <div className="font-bold text-lime-300">{item.proteinGrams}g</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Carbs</div>
                      <div className="font-bold text-emerald-300">{item.carbsGrams}g</div>
                    </div>
                    <div>
                      <div className="text-slate-400">Fat</div>
                      <div className="font-bold text-amber-300">{item.fatGrams}g</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>GI: {item.glycemicIndex}</span>
                    <span>Sodium: {item.sodiumMg}mg</span>
                    <span>Hydration: {item.hydrationIndex}%</span>
                  </div>

                  {allergens.length > 0 && (
                    <p className="text-xs text-amber-300">
                      Contains: {allergens.join(', ')}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => toggleCompareItem(item)}
                  className={`w-full py-2 rounded-xl text-xs font-bold border transition ${
                    isSelected
                      ? 'bg-lime-400 text-slate-950 border-lime-300'
                      : 'bg-slate-950 text-slate-200 border-slate-700 hover:border-lime-400/60'
                  }`}
                >
                  {isSelected ? 'Selected for Compare ✓' : 'Compare Head-to-Head'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={offset === 0}
          onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-sm font-semibold disabled:opacity-40"
        >
          Previous
        </button>
        <span className="text-xs text-slate-400">
          Showing {result.totalMatches === 0 ? 0 : offset + 1}–
          {Math.min(offset + PAGE_SIZE, result.totalMatches)} of {result.totalMatches}
        </span>
        <button
          type="button"
          disabled={!result.hasMore}
          onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200 text-sm font-semibold disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
};
