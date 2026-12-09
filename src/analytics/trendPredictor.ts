import { clampFiniteNumber } from '../security/sanitizer';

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
