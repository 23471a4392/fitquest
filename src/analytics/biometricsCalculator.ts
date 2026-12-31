import { clampFiniteNumber } from '../security/sanitizer';

export interface BiometricsSummary {
  bmi: number;
  waistToHeightRatio: number;
  waistToHipRatio?: number;
  whTrRiskCategory: 'Low Risk' | 'Increased Risk' | 'High Risk';
  idealWeightRangeKg: { min: number; max: number };
}

export interface EnergyProfile {
  bmrKcal: number;
  tdeeKcal: number;
  activityFactor: number;
}

export function computeAdvancedBiometrics(
  weightKg: number,
  heightCm: number,
  waistCm: number,
  hipCm?: number
): BiometricsSummary {
  const safeWeight = clampFiniteNumber(weightKg, 25, 350, 70);
  const safeHeight = clampFiniteNumber(heightCm, 90, 260, 170);
  const safeWaist = clampFiniteNumber(waistCm, 40, 220, 80);

  const heightM = safeHeight / 100;
  const bmi = Math.round((safeWeight / (heightM * heightM)) * 10) / 10;
  const whtr = Math.round((safeWaist / safeHeight) * 100) / 100;
  const whr =
    hipCm !== undefined && Number.isFinite(hipCm) && hipCm > 30
      ? Math.round((safeWaist / hipCm) * 100) / 100
      : undefined;

  let risk: BiometricsSummary['whTrRiskCategory'] = 'Low Risk';
  if (whtr > 0.58) risk = 'High Risk';
  else if (whtr > 0.5) risk = 'Increased Risk';

  const minIdeal = Math.round(18.5 * heightM * heightM * 10) / 10;
  const maxIdeal = Math.round(24.9 * heightM * heightM * 10) / 10;

  return {
    bmi,
    waistToHeightRatio: whtr,
    waistToHipRatio: whr,
    whTrRiskCategory: risk,
    idealWeightRangeKg: { min: minIdeal, max: maxIdeal },
  };
}

export function computeBMRAndTDEE(
  weightKg: number,
  heightCm: number,
  ageYears: number,
  sex: 'male' | 'female',
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete'
): EnergyProfile {
  const safeWeight = clampFiniteNumber(weightKg, 25, 350, 70);
  const safeHeight = clampFiniteNumber(heightCm, 90, 260, 170);
  const safeAge = clampFiniteNumber(ageYears, 12, 100, 30);

  const base = 10 * safeWeight + 6.25 * safeHeight - 5 * safeAge;
  const bmr = Math.round(sex === 'male' ? base + 5 : base - 161);

  const factorMap: Record<typeof activityLevel, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    athlete: 1.9,
  };
  const activityFactor = factorMap[activityLevel];

  return {
    bmrKcal: bmr,
    tdeeKcal: Math.round(bmr * activityFactor),
    activityFactor,
  };
}

export function computeLeanBodyMass(weightKg: number, bodyFatPct: number): {
  leanMassKg: number;
  fatMassKg: number;
} {
  const safeWeight = clampFiniteNumber(weightKg, 25, 350, 70);
  const safeBf = clampFiniteNumber(bodyFatPct, 3, 60, 18);
  const fatMassKg = Math.round(safeWeight * (safeBf / 100) * 10) / 10;
  const leanMassKg = Math.round((safeWeight - fatMassKg) * 10) / 10;
  return { leanMassKg, fatMassKg };
}
