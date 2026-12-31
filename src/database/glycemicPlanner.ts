import type { UniversalFoodItem } from './nutritionDatabase';

export type GlycemicZone = 'low' | 'moderate' | 'high';
export type GlycemicLoadClass = 'low' | 'medium' | 'high';
export type TimingWindow = 'pre_run_90m' | 'pre_run_30m' | 'intra_run' | 'post_run' | 'rest_day';

export interface MealGlycemicSummary {
  weightedGI: number;
  totalGL: number;
  giZone: GlycemicZone;
  glClass: GlycemicLoadClass;
  totalCarbsGrams: number;
  totalFiberGrams: number;
  netCarbsGrams: number;
  suitabilityScore: number;
  recommendation: string;
}

export interface DailyGlycemicBudget {
  dailyGLTarget: number;
  usedGL: number;
  remainingGL: number;
  utilizationPct: number;
  status: 'under' | 'on_target' | 'exceeded';
}

export function classifyGlycemicIndex(gi: number): GlycemicZone {
  if (!Number.isFinite(gi) || gi <= 55) return 'low';
  if (gi <= 69) return 'moderate';
  return 'high';
}

export function classifyGlycemicLoad(gl: number): GlycemicLoadClass {
  if (!Number.isFinite(gl) || gl <= 10) return 'low';
  if (gl <= 19) return 'medium';
  return 'high';
}

export function computeMealGlycemicProfile(
  items: UniversalFoodItem[],
  window: TimingWindow = 'pre_run_90m'
): MealGlycemicSummary {
  let totalCarbs = 0;
  let totalFiber = 0;
  let weightedGISum = 0;
  let totalGL = 0;

  for (const item of items) {
    const carbs = Math.max(0, item.carbsGrams);
    const fiber = Math.max(0, item.fiberGrams);
    const gi = Math.max(0, Math.min(110, item.glycemicIndex ?? 50));
    const itemGL = item.glycemicLoad !== undefined ? Math.max(0, item.glycemicLoad) : (gi * carbs) / 100;

    totalCarbs += carbs;
    totalFiber += fiber;
    weightedGISum += gi * carbs;
    totalGL += itemGL;
  }

  const weightedGI = totalCarbs > 0 ? Math.round(weightedGISum / totalCarbs) : 0;
  const roundedGL = Math.round(totalGL * 10) / 10;
  const netCarbs = Math.max(0, Math.round((totalCarbs - totalFiber) * 10) / 10);
  const giZone = classifyGlycemicIndex(weightedGI);
  const glClass = classifyGlycemicLoad(roundedGL);

  let suitabilityScore = 75;
  let recommendation = 'Balanced glycemic profile suitable for everyday athletic nutrition.';

  if (window === 'rest_day') {
    suitabilityScore = giZone === 'low' ? 95 : giZone === 'moderate' ? 72 : 35;
    recommendation =
      giZone === 'low'
        ? 'Ideal low-GI choice to maintain steady insulin sensitivity on recovery days.'
        : 'Pair with protein, fiber, and healthy fats to flatten the glucose curve on rest days.';
  } else if (window === 'pre_run_90m') {
    suitabilityScore = giZone === 'low' || giZone === 'moderate' ? 92 : 60;
    recommendation =
      giZone === 'high'
        ? 'High-GI spike may cause rebound hypoglycemia; better reserved for <30m pre-run or post-run.'
        : 'Sustained-release carbohydrate energy matches a 90-minute pre-run fueling window.';
  } else if (window === 'pre_run_30m' || window === 'intra_run') {
    suitabilityScore = giZone === 'high' ? 94 : giZone === 'moderate' ? 84 : 52;
    recommendation =
      totalFiber > 6
        ? 'Fiber content is relatively high for immediate pre/intra-run digestion; prefer lower-fiber fuel.'
        : 'Fast-absorbing glycogen availability supports immediate high-output running.';
  } else if (window === 'post_run') {
    suitabilityScore = giZone === 'high' ? 95 : giZone === 'moderate' ? 86 : 70;
    recommendation =
      'Post-run GLUT4 uptake favors moderate-to-high GI carbs paired with 20-35g protein.';
  }

  return {
    weightedGI,
    totalGL: roundedGL,
    giZone,
    glClass,
    totalCarbsGrams: Math.round(totalCarbs * 10) / 10,
    totalFiberGrams: Math.round(totalFiber * 10) / 10,
    netCarbsGrams: netCarbs,
    suitabilityScore: Math.max(0, Math.min(100, Math.round(suitabilityScore))),
    recommendation,
  };
}

export function computeDailyGlycemicBudget(
  usedGL: number,
  goal: 'weight_loss' | 'maintain_weight' | 'fitness' | 'healthy_lifestyle',
  runDistanceKm = 0
): DailyGlycemicBudget {
  const baseTarget =
    goal === 'weight_loss' ? 65 : goal === 'fitness' ? 115 : goal === 'maintain_weight' ? 90 : 80;
  const runBonus = Math.min(70, Math.max(0, runDistanceKm) * 3.5);
  const dailyGLTarget = Math.round(baseTarget + runBonus);
  const safeUsed = Math.max(0, Math.round(usedGL * 10) / 10);
  const remainingGL = Math.round((dailyGLTarget - safeUsed) * 10) / 10;
  const utilizationPct = dailyGLTarget > 0 ? Math.round((safeUsed / dailyGLTarget) * 100) : 0;

  let status: DailyGlycemicBudget['status'] = 'on_target';
  if (safeUsed > dailyGLTarget * 1.1) status = 'exceeded';
  else if (safeUsed < dailyGLTarget * 0.7) status = 'under';

  return {
    dailyGLTarget,
    usedGL: safeUsed,
    remainingGL,
    utilizationPct,
    status,
  };
}
