import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  CheckSquare,
  ChefHat,
  Flame,
  RefreshCw,
  ShoppingBasket,
  Sparkles,
} from 'lucide-react';
import type { FitnessGoal, PlayerProfile } from '../types/game';
import { calculatePersonalizedMacros } from '../recipes/macroCalculator';
import { generate7DayMealPlan } from '../recipes/mealPlanner';
import { generateWeeklyGroceryList } from '../recipes/groceryListEngine';
import { PERFORMANCE_SMOOTHIES } from '../recipes/smoothiesAndShakes';
import { getSmartSwaps } from '../recipes/healthySwaps';
import { HOMEMADE_ENERGY_BITES } from '../recipes/energyBites';
import { ATHLETIC_RECIPES, filterRecipesByTiming } from '../recipes/recipeDatabase';

interface RecipePlannerScreenProps {
  player: PlayerProfile | null;
  onBack: () => void;
  onPlayNow: () => void;
}

type TimingFilter = 'all' | 'pre_run' | 'post_run' | 'recovery' | 'anytime';

export const RecipePlannerScreen: React.FC<RecipePlannerScreenProps> = ({
  player,
  onBack,
  onPlayNow,
}) => {
  const [weightKg, setWeightKg] = useState<number>(player?.currentWeightKg ?? 72);
  const [goal, setGoal] = useState<FitnessGoal>(player?.fitnessGoal ?? 'fitness');
  const [weeklyMileageKm, setWeeklyMileageKm] = useState<number>(30);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [timingFilter, setTimingFilter] = useState<TimingFilter>('all');
  const [checkedGroceries, setCheckedGroceries] = useState<Record<string, boolean>>({});

  const macros = useMemo(
    () => calculatePersonalizedMacros(weightKg, goal, weeklyMileageKm),
    [weightKg, goal, weeklyMileageKm]
  );

  const weeklyPlan = useMemo(
    () => generate7DayMealPlan(macros.dailyCalories),
    [macros.dailyCalories]
  );

  const activeDay = weeklyPlan[selectedDayIndex] ?? weeklyPlan[0];
  const groceryList = useMemo(() => generateWeeklyGroceryList(), []);
  const swaps = useMemo(() => getSmartSwaps(), []);

  const filteredRecipes = useMemo(
    () => (timingFilter === 'all' ? ATHLETIC_RECIPES : filterRecipesByTiming(timingFilter)),
    [timingFilter]
  );

  const toggleGroceryItem = (item: string) => {
    setCheckedGroceries((prev) => ({ ...prev, [item]: !prev[item] }));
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
              <ChefHat className="w-7 h-7 text-lime-400" />
              Athletic Kitchen & 7-Day Meal Planner
            </h1>
            <p className="text-sm text-slate-400">
              Custom daily macro targets, 7-day fueling calendar, smoothies, smart swaps, and grocery list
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

      {/* Personalized Macro Calculator */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>Weight (kg)</span>
            <input
              type="number"
              min={35}
              max={200}
              value={weightKg}
              onChange={(e) => setWeightKg(Math.max(35, Number(e.target.value) || 72))}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>Weekly Mileage (km)</span>
            <input
              type="number"
              min={0}
              max={200}
              value={weeklyMileageKm}
              onChange={(e) => setWeeklyMileageKm(Math.max(0, Number(e.target.value) || 0))}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>Nutrition Goal</span>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value as FitnessGoal)}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            >
              <option value="weight_loss">Weight Loss (-400 kcal)</option>
              <option value="maintain_weight">Maintain Weight</option>
              <option value="fitness">Fitness & Performance (+300 kcal)</option>
              <option value="healthy_lifestyle">Healthy Lifestyle</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">Daily Target</div>
            <div className="text-xl font-black text-white">{macros.dailyCalories} kcal</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">Protein</div>
            <div className="text-xl font-black text-lime-300">{macros.proteinGrams}g</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">Carbs</div>
            <div className="text-xl font-black text-emerald-300">{macros.carbsGrams}g</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">Healthy Fat</div>
            <div className="text-xl font-black text-amber-300">{macros.fatGrams}g</div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-xs text-slate-400">Hydration Target</div>
            <div className="text-xl font-black text-emerald-200">{macros.waterLiters} L</div>
          </div>
        </div>
      </div>

      {/* 7-Day Meal Plan */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-white flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-lime-400" />
            7-Day Runner Meal Schedule
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {weeklyPlan.map((day, idx) => (
              <button
                key={day.dayName}
                type="button"
                onClick={() => setSelectedDayIndex(idx)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                  selectedDayIndex === idx
                    ? 'bg-lime-400 text-slate-950 border-lime-300'
                    : 'bg-slate-950 text-slate-300 border-slate-700'
                }`}
              >
                {day.dayName.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-400">
          {activeDay.dayName} Budget: <strong className="text-white">{activeDay.totalCalories} kcal</strong> • P{' '}
          {activeDay.totalProteinGrams}g / C {activeDay.totalCarbsGrams}g / F {activeDay.totalFatGrams}g
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            { slot: 'Breakfast', recipe: activeDay.breakfast },
            { slot: 'Lunch', recipe: activeDay.lunch },
            { slot: 'Dinner', recipe: activeDay.dinner },
            { slot: 'Snack', recipe: activeDay.snack },
          ].map(({ slot, recipe }) => (
            <div
              key={slot}
              className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col gap-1.5"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                {slot}
              </span>
              <span className="font-bold text-white text-sm">{recipe.title}</span>
              <span className="text-slate-400">
                {recipe.calories} kcal • P {recipe.proteinGrams}g • C {recipe.carbsGrams}g
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Athletic Recipes + Smoothies + Energy Bites */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              Athletic Recipe Library
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(['all', 'pre_run', 'post_run', 'recovery', 'anytime'] as TimingFilter[]).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTimingFilter(t)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                      timingFilter === t
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950 border-slate-700 text-slate-400'
                    }`}
                  >
                    {t.replace('_', ' ')}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {filteredRecipes.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white text-sm">{rec.title}</span>
                  <span className="px-2 py-0.5 rounded-full bg-lime-500/20 text-lime-300 font-bold">
                    {rec.calories} kcal
                  </span>
                </div>
                <div className="text-slate-400">
                  Prep {rec.prepTimeMinutes}m • Cook {rec.cookTimeMinutes}m • Fiber {rec.fiberGrams}g
                </div>
                <div className="text-emerald-300">{rec.athleticBenefits[0]}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
          <h2 className="font-bold text-white">Smoothies & Power Bites</h2>
          {PERFORMANCE_SMOOTHIES.map((sm) => (
            <div
              key={sm.id}
              className="rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs flex flex-col gap-1"
            >
              <div className="font-bold text-lime-300">{sm.name}</div>
              <div className="text-slate-400">
                {sm.calories} kcal • P {sm.proteinGrams}g • C {sm.carbsGrams}g
              </div>
              <div className="text-slate-300">{sm.benefits}</div>
            </div>
          ))}
          <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/30 p-3 text-xs flex flex-col gap-1">
            <div className="font-bold text-emerald-300">{HOMEMADE_ENERGY_BITES.name}</div>
            <div className="text-slate-300">
              Makes {HOMEMADE_ENERGY_BITES.makesCount} • {HOMEMADE_ENERGY_BITES.caloriesPerBite}{' '}
              kcal / bite ({HOMEMADE_ENERGY_BITES.carbsPerBite}g carbs)
            </div>
          </div>
        </div>
      </div>

      {/* Smart Swaps + Interactive Grocery Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
          <h2 className="font-bold text-white flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-amber-400" />
            Smart Junk-to-Fuel Upgrades
          </h2>
          <div className="flex flex-col gap-2 text-xs">
            {swaps.map((s) => (
              <div
                key={s.unhealthyName}
                className="rounded-xl bg-slate-950 border border-slate-800 p-3 flex flex-col gap-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-400 line-through">{s.unhealthyName}</span>
                  <span className="font-bold text-lime-300">-{s.calorieSavings} kcal</span>
                </div>
                <div className="font-bold text-emerald-300">{s.healthyAlternative}</div>
                <div className="text-slate-400">{s.healthUpgradeReason}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
          <h2 className="font-bold text-white flex items-center gap-2">
            <ShoppingBasket className="w-5 h-5 text-lime-400" />
            Weekly Grocery Checklist
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              { label: 'Produce', items: groceryList.produce },
              { label: 'Protein & Meat', items: groceryList.proteinAndMeat },
              { label: 'Grains & Pantry', items: groceryList.bulkGrainsAndPantry },
              { label: 'Hydration & Supps', items: groceryList.supplementsAndHydration },
            ].map((section) => (
              <div key={section.label} className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="font-bold text-emerald-300 mb-1.5">{section.label}</div>
                <div className="flex flex-col gap-1">
                  {section.items.map((item) => {
                    const checked = Boolean(checkedGroceries[item]);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleGroceryItem(item)}
                        className={`text-left flex items-center gap-1.5 py-0.5 ${
                          checked ? 'line-through text-slate-500' : 'text-slate-200'
                        }`}
                      >
                        <CheckSquare
                          className={`w-3.5 h-3.5 shrink-0 ${
                            checked ? 'text-lime-400' : 'text-slate-600'
                          }`}
                        />
                        <span>{item}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
