export interface ProgressDataPoint {
  date: string;
  weightKg: number;
  bmi: number;
  averagePaceSecondsPerKm: number;
  distanceKm: number;
  score: number;
}

export interface ProgressTrendSummary {
  weightDeltaKg: number;
  bmiDelta: number;
  paceImprovementPct: number;
  totalDistanceKm: number;
  averageScore?: number;
  bestScore?: number;
  scoreDelta?: number;
}

export function computeProgressTrends(history: ProgressDataPoint[]): ProgressTrendSummary {
  const clean = history.filter(
    (h) =>
      Number.isFinite(h.weightKg) &&
      Number.isFinite(h.bmi) &&
      Number.isFinite(h.averagePaceSecondsPerKm) &&
      Number.isFinite(h.distanceKm) &&
      Number.isFinite(h.score)
  );

  if (clean.length === 0) {
    return {
      weightDeltaKg: 0,
      bmiDelta: 0,
      paceImprovementPct: 0,
      totalDistanceKm: 0,
      averageScore: 0,
      bestScore: 0,
      scoreDelta: 0,
    };
  }

  const totalDist = Math.round(clean.reduce((acc, h) => acc + Math.max(0, h.distanceKm), 0) * 10) / 10;
  const averageScore = Math.round(clean.reduce((acc, h) => acc + h.score, 0) / clean.length);
  const bestScore = Math.max(...clean.map((h) => h.score));

  if (clean.length < 2) {
    return {
      weightDeltaKg: 0,
      bmiDelta: 0,
      paceImprovementPct: 0,
      totalDistanceKm: totalDist,
      averageScore,
      bestScore,
      scoreDelta: 0,
    };
  }

  const initial = clean[0];
  const latest = clean[clean.length - 1];

  const weightDelta = Math.round((latest.weightKg - initial.weightKg) * 10) / 10;
  const bmiDelta = Math.round((latest.bmi - initial.bmi) * 10) / 10;
  const paceDelta = initial.averagePaceSecondsPerKm - latest.averagePaceSecondsPerKm;
  const pacePct =
    initial.averagePaceSecondsPerKm > 0
      ? Math.round((paceDelta / initial.averagePaceSecondsPerKm) * 1000) / 10
      : 0;

  return {
    weightDeltaKg: weightDelta,
    bmiDelta,
    paceImprovementPct: pacePct,
    totalDistanceKm: totalDist,
    averageScore,
    bestScore,
    scoreDelta: Math.round(latest.score - initial.score),
  };
}

export function computeRollingAverage(values: number[], windowSize = 3): number[] {
  const safeWindow = Math.max(1, Math.floor(windowSize));
  const clean = values.filter((v) => Number.isFinite(v));
  const out: number[] = [];

  for (let i = 0; i < clean.length; i++) {
    const start = Math.max(0, i - safeWindow + 1);
    const slice = clean.slice(start, i + 1);
    const avg = slice.reduce((sum, v) => sum + v, 0) / slice.length;
    out.push(Math.round(avg * 100) / 100);
  }
  return out;
}
