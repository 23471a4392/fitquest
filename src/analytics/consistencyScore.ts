import { clampFiniteNumber } from '../security/sanitizer';

export function calculateWeeklyConsistencyScore(runDaysCountInWeek: number, targetDays = 4): number {
  const safeRuns = clampFiniteNumber(runDaysCountInWeek, 0, 14, 0);
  const safeTarget = clampFiniteNumber(targetDays, 1, 14, 4);
  const pct = (safeRuns / safeTarget) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
}
