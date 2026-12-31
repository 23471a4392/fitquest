import { clampFiniteNumber } from '../security/sanitizer';

export interface WeightProjectionPoint {
  week: number;
  projectedWeightKg: number;
  cumulativeDeltaKg: number;
}

export function predictNextMonthWeight(
  currentWeightKg: number,
  targetWeightKg: number,
  weeklyDeficitCalories: number
): number {
  const safeCurrent = clampFiniteNumber(currentWeightKg, 30, 300, 75);
  const safeTarget = clampFiniteNumber(targetWeightKg, 30, 300, 70);
  const safeDeficit = clampFiniteNumber(weeklyDeficitCalories, -10000, 10000, 0);

  // 1 kg body fat ~ 7700 kcal
  const weeklyChangeKg = Math.abs(safeDeficit) / 7700;
  const fourWeeksChange = weeklyChangeKg * 4;

  if (safeCurrent > safeTarget) {
    return Math.max(safeTarget, Math.round((safeCurrent - fourWeeksChange) * 10) / 10);
  }
  if (safeCurrent < safeTarget) {
    return Math.min(safeTarget, Math.round((safeCurrent + fourWeeksChange) * 10) / 10);
  }
  return safeCurrent;
}

export function estimateWeeksToGoal(
  currentWeightKg: number,
  targetWeightKg: number,
  weeklyCalorieDelta: number
): number | null {
  const safeCurrent = clampFiniteNumber(currentWeightKg, 30, 300, 75);
  const safeTarget = clampFiniteNumber(targetWeightKg, 30, 300, 70);
  const deltaKg = Math.abs(safeCurrent - safeTarget);
  if (deltaKg < 0.05) return 0;

  const absWeeklyCal = Math.abs(clampFiniteNumber(weeklyCalorieDelta, -10000, 10000, 0));
  if (absWeeklyCal < 50) return null;

  const weeklyRateKg = absWeeklyCal / 7700;
  return Math.ceil(deltaKg / weeklyRateKg);
}

export function buildWeightProjectionSeries(
  currentWeightKg: number,
  targetWeightKg: number,
  weeklyCalorieDelta: number,
  weeks = 12
): WeightProjectionPoint[] {
  const safeCurrent = clampFiniteNumber(currentWeightKg, 30, 300, 75);
  const safeTarget = clampFiniteNumber(targetWeightKg, 30, 300, 70);
  const safeWeeks = Math.max(1, Math.min(52, Math.floor(weeks)));
  const direction = safeTarget < safeCurrent ? -1 : safeTarget > safeCurrent ? 1 : 0;
  const baseWeeklyRate = Math.abs(clampFiniteNumber(weeklyCalorieDelta, -10000, 10000, 0)) / 7700;

  const series: WeightProjectionPoint[] = [
    { week: 0, projectedWeightKg: Math.round(safeCurrent * 10) / 10, cumulativeDeltaKg: 0 },
  ];

  let weight = safeCurrent;
  for (let w = 1; w <= safeWeeks; w++) {
    // Gradual metabolic adaptation factor (~1.5% dampening per week, floored at 0.72)
    const adaptation = Math.max(0.72, 1 - (w - 1) * 0.015);
    weight += direction * baseWeeklyRate * adaptation;
    if (direction < 0) weight = Math.max(safeTarget, weight);
    if (direction > 0) weight = Math.min(safeTarget, weight);

    const rounded = Math.round(weight * 10) / 10;
    series.push({
      week: w,
      projectedWeightKg: rounded,
      cumulativeDeltaKg: Math.round((rounded - safeCurrent) * 10) / 10,
    });
  }

  return series;
}
