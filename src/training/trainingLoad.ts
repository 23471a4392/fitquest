export interface TrainingLoadAudit {
  acuteLoadKm: number;
  chronicLoadKm: number;
  acwrRatio: number;
  injuryRiskStatus: 'Safe Sweet Spot' | 'Under-training' | 'Elevated Risk' | 'High Danger Zone';
  recommendedAdjustment: string;
}

export interface MonotonyAndStrainReport {
  weeklyTotalLoad: number;
  meanDailyLoad: number;
  monotony: number;
  strain: number;
  riskTier: 'Low' | 'Moderate' | 'High';
}

export function evaluateACWR(
  past7DaysMileageKm: number,
  past28DaysAverageWeeklyMileageKm: number
): TrainingLoadAudit {
  const safeAcute =
    Number.isFinite(past7DaysMileageKm) && past7DaysMileageKm >= 0 ? past7DaysMileageKm : 0;
  const safeChronic =
    Number.isFinite(past28DaysAverageWeeklyMileageKm) && past28DaysAverageWeeklyMileageKm > 0
      ? past28DaysAverageWeeklyMileageKm
      : 0;

  const acwr = safeChronic > 0 ? safeAcute / safeChronic : safeAcute > 0 ? 1.5 : 1.0;
  const roundedAcwr = Math.round(acwr * 100) / 100;

  let status: TrainingLoadAudit['injuryRiskStatus'] = 'Safe Sweet Spot';
  let adj = 'Maintain current progressive overload structure (+5-8% next week).';

  if (roundedAcwr < 0.8) {
    status = 'Under-training';
    adj = 'Mileage dropped significantly. Gradually build back volume to maintain cardiovascular conditioning.';
  } else if (roundedAcwr <= 1.3) {
    status = 'Safe Sweet Spot';
    adj = 'Optimal zone for fitness adaptations while keeping injury risks minimal.';
  } else if (roundedAcwr <= 1.5) {
    status = 'Elevated Risk';
    adj = 'Workload spike detected. Cap weekly mileage increase and schedule an active recovery session.';
  } else {
    status = 'High Danger Zone';
    adj = 'Critical workload jump (>1.5 ACWR). High risk of stress fractures. Reduce mileage by 25% immediately.';
  }

  return {
    acuteLoadKm: Math.round(safeAcute * 10) / 10,
    chronicLoadKm: Math.round(safeChronic * 10) / 10,
    acwrRatio: roundedAcwr,
    injuryRiskStatus: status,
    recommendedAdjustment: adj,
  };
}

export function evaluateEWMAACWR(dailyLoads: number[]): TrainingLoadAudit {
  const valid = dailyLoads.map((v) => (Number.isFinite(v) && v >= 0 ? v : 0));
  if (valid.length === 0) return evaluateACWR(0, 0);

  const lambdaA = 2 / (7 + 1);
  const lambdaC = 2 / (28 + 1);
  let acute = valid[0];
  let chronic = valid[0];

  for (let i = 1; i < valid.length; i++) {
    acute = valid[i] * lambdaA + acute * (1 - lambdaA);
    chronic = valid[i] * lambdaC + chronic * (1 - lambdaC);
  }

  return evaluateACWR(acute * 7, chronic * 7);
}

export function computeMonotonyAndStrain(dailySessionLoads: number[]): MonotonyAndStrainReport {
  const cleaned = dailySessionLoads
    .slice(-7)
    .map((v) => (Number.isFinite(v) && v >= 0 ? v : 0));
  if (cleaned.length === 0) {
    return { weeklyTotalLoad: 0, meanDailyLoad: 0, monotony: 0, strain: 0, riskTier: 'Low' };
  }

  const total = cleaned.reduce((sum, v) => sum + v, 0);
  const mean = total / cleaned.length;
  const variance = cleaned.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / cleaned.length;
  const stdDev = Math.sqrt(variance);
  const monotony = stdDev > 0.001 ? Math.min(10, mean / stdDev) : mean > 0 ? 10 : 0;
  const roundedMonotony = Math.round(monotony * 100) / 100;
  const strain = Math.round(total * roundedMonotony);

  let riskTier: MonotonyAndStrainReport['riskTier'] = 'Low';
  if (roundedMonotony >= 2.0 || strain >= 6000) riskTier = 'High';
  else if (roundedMonotony >= 1.5 || strain >= 4000) riskTier = 'Moderate';

  return {
    weeklyTotalLoad: Math.round(total * 10) / 10,
    meanDailyLoad: Math.round(mean * 10) / 10,
    monotony: roundedMonotony,
    strain,
    riskTier,
  };
}
