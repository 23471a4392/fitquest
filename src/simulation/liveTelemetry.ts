import { calculateRunningCalorieExpenditure } from './energyExpenditure';
import { initializeGlycogenPools, updateGlycogenDepletion } from './glycogenModel';
import { computeSweatRate, simulateHydrationLoss } from './hydrationDynamics';

export interface LiveRunTelemetry {
  caloriesBurned: number;
  glycogenRemainingPct: number;
  hydrationStatus: string;
  fluidDeficitMl: number;
  powerOutputWatts: number;
}

export function computeLiveRunTelemetry(params: {
  weightKg: number;
  distanceMeters: number;
  elapsedSeconds: number;
  healthyFoodsCount: number;
  waterBoostCount: number;
}): LiveRunTelemetry {
  const distanceKm = Math.max(0, params.distanceMeters / 1000);
  const durationMinutes = Math.max(0.1, params.elapsedSeconds / 60);
  const paceMinKm = distanceKm > 0.05 ? Math.min(15, Math.max(2.5, durationMinutes / distanceKm)) : 5.5;

  const energy = calculateRunningCalorieExpenditure(params.weightKg, distanceKm, paceMinKm, 0);

  const initialGlycogen = initializeGlycogenPools(params.weightKg, false);
  const carbsIngested = params.healthyFoodsCount * 12;
  const glycogen = updateGlycogenDepletion(initialGlycogen, durationMinutes, 0.72, carbsIngested);

  const sweatRate = computeSweatRate(params.weightKg, paceMinKm, 22, 55);
  const hydration = simulateHydrationLoss(
    params.weightKg,
    durationMinutes,
    sweatRate,
    params.waterBoostCount * 220,
    params.waterBoostCount * 150
  );

  return {
    caloriesBurned: energy.caloriesBurnedTotal,
    glycogenRemainingPct: Math.max(0, Math.min(100, 100 - glycogen.glycogenDepletionPercentage)),
    hydrationStatus: hydration.dehydrationLevel,
    fluidDeficitMl: hydration.fluidDeficitMl,
    powerOutputWatts: energy.efficiencyWatts,
  };
}
