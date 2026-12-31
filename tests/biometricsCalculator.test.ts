// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  computeAdvancedBiometrics,
  computeBMRAndTDEE,
  computeLeanBodyMass,
} from '../src/analytics/biometricsCalculator';

describe('Advanced Biometrics, BMR/TDEE & Lean Body Mass', () => {
  it('computes WHtR, WHR, BMI, and risk classification accurately', () => {
    const healthy = computeAdvancedBiometrics(68, 175, 78, 96);
    expect(healthy.bmi).toBe(22.2);
    expect(healthy.whTrRiskCategory).toBe('Low Risk');
    expect(healthy.waistToHipRatio).toBe(0.81);

    const elevated = computeAdvancedBiometrics(98, 170, 105);
    expect(elevated.whTrRiskCategory).toBe('High Risk');
  });

  it('calculates Mifflin-St Jeor BMR/TDEE and lean body mass split', () => {
    const male = computeBMRAndTDEE(75, 180, 28, 'male', 'active');
    const female = computeBMRAndTDEE(62, 165, 28, 'female', 'light');
    expect(male.tdeeKcal).toBeGreaterThan(male.bmrKcal);
    expect(male.bmrKcal).toBeGreaterThan(female.bmrKcal);

    const comp = computeLeanBodyMass(80, 15);
    expect(comp.fatMassKg).toBe(12);
    expect(comp.leanMassKg).toBe(68);
  });
});
