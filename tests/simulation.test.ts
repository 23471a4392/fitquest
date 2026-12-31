// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { calculateUSNavyBodyFat, computeBodyComposition } from '../src/simulation/bodyComposition';
import { calculateRunningCalorieExpenditure } from '../src/simulation/energyExpenditure';
import { computeSweatRate, simulateHydrationLoss } from '../src/simulation/hydrationDynamics';
import { calculateLactateAccumulation, estimateLactateThreshold } from '../src/simulation/lactateThreshold';
import { calculateBMR } from '../src/simulation/metabolismEngine';
import { computeLiveRunTelemetry } from '../src/simulation/liveTelemetry';
import { estimateVO2MaxFromRestingHR, getVO2MaxDetails } from '../src/simulation/vo2MaxEstimator';

describe('Simulation Edge-Case & Division-by-Zero Guards', () => {
  it('prevents NaN in US Navy body fat even if waist <= neck', () => {
    const bf = calculateUSNavyBodyFat('male', 0, 30, 45);
    expect(Number.isFinite(bf)).toBe(true);
    expect(bf).toBeGreaterThanOrEqual(4);

    const comp = computeBodyComposition(0, 0, NaN);
    expect(Number.isFinite(comp.ffmi)).toBe(true);
  });

  it('guards sweat rate and hydration deficit against zero pace or zero weight', () => {
    const sweat = computeSweatRate(0, 0, NaN, 200);
    expect(Number.isFinite(sweat)).toBe(true);
    expect(sweat).toBeGreaterThan(0);

    const hyd = simulateHydrationLoss(0, 45, sweat, 0, 0);
    expect(Number.isFinite(hyd.bodyWeightLossPercent)).toBe(true);
  });

  it('guards energy expenditure against zero pace and zero distance', () => {
    const cost = calculateRunningCalorieExpenditure(70, 0, 0, 0);
    expect(Number.isFinite(cost.caloriesBurnedTotal)).toBe(true);
    expect(cost.caloriesBurnedTotal).toBe(0);
    expect(cost.efficiencyWatts).toBe(0);
  });

  it('computes dynamic race predictions from VO2Max rather than static times', () => {
    const elite = getVO2MaxDetails(68, 'male');
    const recreational = getVO2MaxDetails(38, 'male');
    expect(elite.predicted5kTimeFormatted).not.toBe(recreational.predicted5kTimeFormatted);
    expect(Number.isFinite(estimateVO2MaxFromRestingHR(0, 190))).toBe(true);
  });

  it('handles other gender and invalid numbers cleanly in BMR and lactate models', () => {
    const bmr = calculateBMR(NaN, -100, 0, 'other');
    expect(Number.isFinite(bmr.mifflinStJeor)).toBe(true);
    expect(Number.isFinite(bmr.harrisBenedict)).toBe(true);

    const lt = estimateLactateThreshold(180, 50, 0);
    expect(lt.estimatedLT2PaceSecondsPerKm).toBeGreaterThan(0);
    const acc = calculateLactateAccumulation(260, 300, 20);
    expect(acc.bloodLactateMmol).toBeGreaterThan(4.0);
  });

  it('computes unified live run glycogen, burn, and hydration telemetry', () => {
    const telemetry = computeLiveRunTelemetry({
      weightKg: 74,
      distanceMeters: 2500,
      elapsedSeconds: 780,
      healthyFoodsCount: 4,
      waterBoostCount: 2,
    });
    expect(telemetry.caloriesBurned).toBeGreaterThan(150);
    expect(telemetry.glycogenRemainingPct).toBeGreaterThan(50);
    expect(telemetry.glycogenRemainingPct).toBeLessThanOrEqual(100);
  });
});
