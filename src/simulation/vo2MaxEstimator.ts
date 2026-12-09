import { clampFiniteNumber } from '../security/sanitizer';

export interface VO2MaxEstimate {
  vo2MaxMlKgMin: number;
  fitnessCategory: 'Superior' | 'Excellent' | 'Good' | 'Fair' | 'Poor';
  equivalentVDOT: number;
  predicted5kTimeFormatted: string;
  predicted10kTimeFormatted: string;
  predictedHalfMarathonTimeFormatted: string;
}

function formatDurationSeconds(totalSeconds: number): string {
  const rounded = Math.max(60, Math.round(totalSeconds));
  const hours = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function estimateVO2MaxFromCooperTest(distanceMetersCoveredIn12Min: number): number {
  const safeDist = clampFiniteNumber(distanceMetersCoveredIn12Min, 800, 5000, 2200);
  // Cooper formula: (Distance in meters - 504.9) / 44.73
  const vo2 = (safeDist - 504.9) / 44.73;
  return Math.round(Math.max(15, Math.min(90, vo2)) * 10) / 10;
}

export function estimateVO2MaxFromRestingHR(restingHeartRate: number, maxHeartRate: number): number {
  const safeRest = clampFiniteNumber(restingHeartRate, 32, 120, 62);
  const safeMax = clampFiniteNumber(maxHeartRate, safeRest + 20, 230, 185);
  // Uth-Sørensen-Overgaard-Pedersen estimation: 15.3 * (HRmax / HRrest)
  const vo2 = 15.3 * (safeMax / safeRest);
  return Math.round(Math.max(15, Math.min(90, vo2)) * 10) / 10;
}

export function getVO2MaxDetails(vo2Max: number, gender: 'male' | 'female' = 'male'): VO2MaxEstimate {
  const safeVo2 = clampFiniteNumber(vo2Max, 15, 90, 45);
  let category: 'Superior' | 'Excellent' | 'Good' | 'Fair' | 'Poor' = 'Fair';
  const thresholdMale = [35, 42, 51, 58];
  const thresholdFemale = [30, 37, 45, 52];
  const t = gender === 'male' ? thresholdMale : thresholdFemale;

  if (safeVo2 >= t[3]) category = 'Superior';
  else if (safeVo2 >= t[2]) category = 'Excellent';
  else if (safeVo2 >= t[1]) category = 'Good';
  else if (safeVo2 >= t[0]) category = 'Fair';
  else category = 'Poor';

  const vdot = Math.round(safeVo2 * 0.98);
  // Estimate 5K speed in m/min using simplified Daniels oxygen velocity curve (~210 ml/min/kg threshold scaling)
  const fiveKVelocityMetersPerMin = Math.max(115, 29.5 + (safeVo2 - 15) * 4.85);
  const fiveKSec = (5000 / fiveKVelocityMetersPerMin) * 60;
  const tenKSec = fiveKSec * 2.08;
  const halfSec = fiveKSec * 4.62;

  return {
    vo2MaxMlKgMin: safeVo2,
    fitnessCategory: category,
    equivalentVDOT: vdot,
    predicted5kTimeFormatted: formatDurationSeconds(fiveKSec),
    predicted10kTimeFormatted: formatDurationSeconds(tenKSec),
    predictedHalfMarathonTimeFormatted: formatDurationSeconds(halfSec),
  };
}
