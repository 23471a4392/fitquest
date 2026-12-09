import { clampFiniteNumber } from '../security/sanitizer';

export interface BodyCompositionMetrics {
  bodyFatPercentage: number;
  fatMassKg: number;
  leanMassKg: number;
  ffmi: number; // Fat-Free Mass Index
  category: 'Athletic' | 'Fitness' | 'Average' | 'Above Average';
}

export function calculateUSNavyBodyFat(
  gender: 'male' | 'female',
  heightCm: number,
  waistCm: number,
  neckCm: number,
  hipCm?: number
): number {
  const safeHeight = clampFiniteNumber(heightCm, 90, 260, 170);
  const safeNeck = clampFiniteNumber(neckCm, 20, 70, 36);
  const safeWaist = clampFiniteNumber(waistCm, safeNeck + 5, 220, Math.max(80, safeNeck + 10));

  if (gender === 'male') {
    const diff = Math.max(2, safeWaist - safeNeck);
    // 495 / (1.0324 - 0.19077 * log10(waist - neck) + 0.15456 * log10(height)) - 450
    const val = 1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(safeHeight);
    const bf = 495 / Math.max(0.2, val) - 450;
    return Math.round(Math.max(4, Math.min(55, bf)) * 10) / 10;
  } else {
    const rawHip = hipCm && Number.isFinite(hipCm) ? hipCm : safeWaist * 1.15;
    const safeHip = clampFiniteNumber(rawHip, 50, 240, safeWaist * 1.15);
    const diff = Math.max(5, safeWaist + safeHip - safeNeck);
    const val = 1.29579 - 0.35004 * Math.log10(diff) + 0.22100 * Math.log10(safeHeight);
    const bf = 495 / Math.max(0.2, val) - 450;
    return Math.round(Math.max(8, Math.min(60, bf)) * 10) / 10;
  }
}

export function computeBodyComposition(
  totalWeightKg: number,
  heightCm: number,
  bodyFatPercent: number
): BodyCompositionMetrics {
  const safeWeight = clampFiniteNumber(totalWeightKg, 25, 350, 70);
  const safeHeight = clampFiniteNumber(heightCm, 90, 260, 170);
  const safeBf = clampFiniteNumber(bodyFatPercent, 3, 70, 18);

  const fatMass = safeWeight * (safeBf / 100);
  const leanMass = safeWeight - fatMass;
  const heightM = safeHeight / 100;
  const ffmi = leanMass / (heightM * heightM);

  let cat: 'Athletic' | 'Fitness' | 'Average' | 'Above Average' = 'Average';
  if (safeBf < 14) cat = 'Athletic';
  else if (safeBf < 18) cat = 'Fitness';
  else if (safeBf < 24) cat = 'Average';
  else cat = 'Above Average';

  return {
    bodyFatPercentage: safeBf,
    fatMassKg: Math.round(fatMass * 10) / 10,
    leanMassKg: Math.round(leanMass * 10) / 10,
    ffmi: Math.round(ffmi * 10) / 10,
    category: cat,
  };
}
