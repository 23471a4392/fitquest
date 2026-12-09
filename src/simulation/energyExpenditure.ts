import { clampFiniteNumber } from '../security/sanitizer';

export interface RunningEnergyCost {
  netCostKcalPerKm: number;
  grossCostKcalPerKm: number;
  metsEstimated: number;
  caloriesBurnedTotal: number;
  efficiencyWatts: number;
}

export function calculateRunningCalorieExpenditure(
  weightKg: number,
  distanceKm: number,
  paceMinutesPerKm: number,
  gradeInclinePercent = 0
): RunningEnergyCost {
  const safeWeight = clampFiniteNumber(weightKg, 25, 350, 70);
  const safeDistance = clampFiniteNumber(distanceKm, 0, 500, 0);
  const safePace = clampFiniteNumber(paceMinutesPerKm, 2.0, 30.0, 6.0);
  const safeGrade = clampFiniteNumber(gradeInclinePercent, -30, 45, 0);

  // Standard net metabolic cost of running ~ 0.97 kcal / kg / km on flat
  const speedKmh = 60 / safePace;
  const gradeFactor = Math.max(0.4, 1 + (safeGrade * 0.045));

  const netKcalPerKm = 0.97 * safeWeight * gradeFactor;
  const grossKcalPerKm = 1.05 * safeWeight * gradeFactor;
  const totalKcal = grossKcalPerKm * safeDistance;

  // MET calculation
  const speedMetersPerMin = speedKmh * 16.6667;
  const vo2Running = 0.2 * speedMetersPerMin + 0.9 * speedMetersPerMin * (safeGrade / 100) + 3.5;
  const mets = Math.max(1, vo2Running / 3.5);

  const durationSeconds = Math.max(1, safeDistance * safePace * 60);
  const watts = safeDistance > 0 ? (totalKcal * 4184) / durationSeconds : 0;

  return {
    netCostKcalPerKm: Math.round(netKcalPerKm * 10) / 10,
    grossCostKcalPerKm: Math.round(grossKcalPerKm * 10) / 10,
    metsEstimated: Math.round(mets * 10) / 10,
    caloriesBurnedTotal: Math.round(totalKcal),
    efficiencyWatts: Math.round(watts),
  };
}
