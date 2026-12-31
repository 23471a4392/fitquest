export interface RecoveryScoreResult {
  score: number;
  readinessState: 'Peak Readiness' | 'Optimal Training' | 'Caution / Deload' | 'Full Rest Required';
  recommendedSessionType: string;
  factors: {
    sleepScore: number;
    hrvScore: number;
    muscleSorenessScore: number;
    trainingLoadScore: number;
  };
  recommendations: string[];
}

export function computeDailyRecoveryScore(
  sleepHours: number,
  sleepQuality1To10: number,
  restingHRDeltaBpm: number,
  soreness1To10: number,
  acuteLoadRatio: number
): RecoveryScoreResult {
  const safeSleep = Number.isFinite(sleepHours) ? Math.max(0, Math.min(14, sleepHours)) : 7;
  const safeQuality = Number.isFinite(sleepQuality1To10)
    ? Math.max(1, Math.min(10, sleepQuality1To10))
    : 6;
  const safeDeltaHR = Number.isFinite(restingHRDeltaBpm) ? restingHRDeltaBpm : 0;
  const safeSoreness = Number.isFinite(soreness1To10) ? Math.max(1, Math.min(10, soreness1To10)) : 4;
  const safeACWR = Number.isFinite(acuteLoadRatio) && acuteLoadRatio >= 0 ? acuteLoadRatio : 1.0;

  const sleepComp = Math.max(0, Math.min(100, (safeSleep / 8.5) * 60 + safeQuality * 4));
  // Elevated resting HR signals stronger sympathetic stress than slightly lower RHR
  const hrPenalty = safeDeltaHR > 0 ? safeDeltaHR * 9 : Math.abs(safeDeltaHR) * 3;
  const hrComp = Math.max(0, Math.min(100, 100 - hrPenalty));
  const sorenessComp = Math.max(0, Math.min(100, 100 - safeSoreness * 9));
  const loadComp = safeACWR <= 1.2 ? 95 : safeACWR <= 1.4 ? 70 : 40;

  const totalScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(sleepComp * 0.35 + hrComp * 0.25 + sorenessComp * 0.2 + loadComp * 0.2)
    )
  );

  let state: RecoveryScoreResult['readinessState'] = 'Optimal Training';
  let session = 'Standard aerobic progression run with strides';
  const recommendations: string[] = [];

  if (totalScore >= 85) {
    state = 'Peak Readiness';
    session = 'High-intensity interval repeats or lactate tempo workout';
  } else if (totalScore >= 65) {
    state = 'Optimal Training';
    session = 'Moderate aerobic base mileage or steady long run';
  } else if (totalScore >= 45) {
    state = 'Caution / Deload';
    session = 'Easy Zone 1 active recovery flush or foam rolling';
  } else {
    state = 'Full Rest Required';
    session = 'Complete rest day with nutrient-dense anti-inflammatory meals';
  }

  if (sleepComp < 70) recommendations.push('Prioritize an extra 60 minutes of sleep tonight.');
  if (safeDeltaHR >= 5) recommendations.push('Elevated resting HR detected — verify hydration and stress load.');
  if (safeSoreness >= 6) recommendations.push('Add 15 minutes of mobility, foam rolling, and tart cherry recovery.');
  if (safeACWR > 1.3) recommendations.push('Reduce weekly running volume by 15-25% to prevent overload injury.');
  if (recommendations.length === 0) recommendations.push('Metrics look balanced — proceed with planned progression.');

  return {
    score: totalScore,
    readinessState: state,
    recommendedSessionType: session,
    factors: {
      sleepScore: Math.round(sleepComp),
      hrvScore: Math.round(hrComp),
      muscleSorenessScore: Math.round(sorenessComp),
      trainingLoadScore: Math.round(loadComp),
    },
    recommendations,
  };
}

export function computeWeeklyReadinessTrend(scores: number[]): {
  average: number;
  trendDelta: number;
  direction: 'improving' | 'stable' | 'declining';
} {
  const valid = scores.filter((s) => Number.isFinite(s)).map((s) => Math.max(0, Math.min(100, s)));
  if (valid.length === 0) return { average: 0, trendDelta: 0, direction: 'stable' };
  const average = Math.round(valid.reduce((sum, s) => sum + s, 0) / valid.length);
  if (valid.length < 2) return { average, trendDelta: 0, direction: 'stable' };
  const trendDelta = Math.round(valid[valid.length - 1] - valid[0]);
  const direction = trendDelta >= 5 ? 'improving' : trendDelta <= -5 ? 'declining' : 'stable';
  return { average, trendDelta, direction };
}
