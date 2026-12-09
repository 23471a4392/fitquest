import { clampFiniteNumber } from '../security/sanitizer';

export interface HydrationState {
  fluidDeficitMl: number;
  bodyWeightLossPercent: number;
  plasmaOsmolalityMoms: number;
  sweatRateMlPerHour: number;
  sodiumLossMg: number;
  dehydrationLevel: 'hydrated' | 'mild' | 'moderate' | 'severe' | 'critical';
  performanceImpairmentPercent: number;
}

export function computeSweatRate(
  weightKg: number,
  runningPaceMinKm: number,
  ambientTempCelsius: number,
  humidityPercent: number
): number {
  const safeWeight = clampFiniteNumber(weightKg, 25, 350, 70);
  const safePace = clampFiniteNumber(runningPaceMinKm, 2.0, 20.0, 5.5);
  const safeTemp = clampFiniteNumber(ambientTempCelsius, -20, 55, 22);
  const safeHumidity = clampFiniteNumber(humidityPercent, 0, 100, 50);

  // Base sweat rate: 0.8 L / hr at 20C moderate pace
  const speedFactor = (6.0 / safePace) * 0.3;
  const heatFactor = Math.max(0, (safeTemp - 18) * 0.045);
  const humidityFactor = (safeHumidity / 100) * 0.15;

  const rateLiters = 0.6 + speedFactor + heatFactor + humidityFactor + (safeWeight * 0.005);
  return Math.round(rateLiters * 1000); // in ml/hr
}

export function simulateHydrationLoss(
  startingWeightKg: number,
  durationMinutes: number,
  sweatRateMlHr: number,
  fluidConsumedMl: number,
  sodiumConsumedMg: number
): HydrationState {
  const safeWeight = clampFiniteNumber(startingWeightKg, 25, 350, 70);
  const safeDuration = clampFiniteNumber(durationMinutes, 0, 1440, 30);
  const safeSweatRate = clampFiniteNumber(sweatRateMlHr, 0, 5000, 800);
  const safeFluid = clampFiniteNumber(fluidConsumedMl, 0, 15000, 0);
  const safeSodium = clampFiniteNumber(sodiumConsumedMg, 0, 20000, 0);

  const totalSweatMl = (safeSweatRate / 60) * safeDuration;
  const netDeficitMl = Math.max(0, totalSweatMl - safeFluid);

  // 1000ml fluid loss ~ 1kg bodyweight loss
  const weightLostKg = netDeficitMl / 1000;
  const weightLossPercent = Math.round((weightLostKg / safeWeight) * 1000) / 10;

  // Sodium loss in sweat: ~900mg per Liter of sweat
  const totalSodiumLossMg = Math.round((totalSweatMl / 1000) * 900) - safeSodium;

  // Plasma Osmolality baseline 285 mOsm/kg
  const osmolality = 285 + (weightLossPercent * 3.5);

  let level: 'hydrated' | 'mild' | 'moderate' | 'severe' | 'critical' = 'hydrated';
  let impairment = 0;

  if (weightLossPercent > 5.0) {
    level = 'critical';
    impairment = 30;
  } else if (weightLossPercent > 3.5) {
    level = 'severe';
    impairment = 18;
  } else if (weightLossPercent > 2.0) {
    level = 'moderate';
    impairment = 10;
  } else if (weightLossPercent > 1.0) {
    level = 'mild';
    impairment = 4;
  }

  return {
    fluidDeficitMl: Math.round(netDeficitMl),
    bodyWeightLossPercent: weightLossPercent,
    plasmaOsmolalityMoms: Math.round(osmolality),
    sweatRateMlPerHour: safeSweatRate,
    sodiumLossMg: Math.max(0, totalSodiumLossMg),
    dehydrationLevel: level,
    performanceImpairmentPercent: impairment,
  };
}
