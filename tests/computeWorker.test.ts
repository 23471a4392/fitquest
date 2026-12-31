import { describe, expect, it } from 'vitest';
import { handleWorkerRequest, runComputeTask, type BatchMetricsResult } from '../src/workers/computeHandlers';
import { FitQuestWorkerClient } from '../src/workers/workerClient';

describe('Off-Main-Thread Analytics & Biometrics Compute Worker', () => {
  it('computes biometrics, pace std dev, percentile rank, and weight projection', () => {
    const bio = handleWorkerRequest({
      id: '1',
      type: 'biometrics',
      payload: { weightKg: 72, heightCm: 178, waistCm: 82, hipCm: 96 },
    });
    expect(bio.ok).toBe(true);
    if (bio.ok) {
      const result = bio.result as { bmi: number; whTrRiskCategory: string };
      expect(result.bmi).toBeCloseTo(22.7, 1);
      expect(result.whTrRiskCategory).toBe('Low Risk');
    }

    const pace = handleWorkerRequest({
      id: '2',
      type: 'pace-std',
      payload: { splitsSeconds: [295, 300, 305, 300] },
    });
    expect(pace.ok).toBe(true);
    if (pace.ok) {
      expect(pace.result as number).toBeGreaterThan(0);
    }

    const pct = handleWorkerRequest({
      id: '3',
      type: 'percentile-rank',
      payload: { score: 850, allScores: [400, 600, 800, 1000] },
    });
    expect(pct.ok).toBe(true);
    if (pct.ok) {
      expect(pct.result).toBe(75);
    }

    const proj = handleWorkerRequest({
      id: '4',
      type: 'weight-projection',
      payload: { currentWeightKg: 80, targetWeightKg: 72, weeklyDeficitCalories: 3850 },
    });
    expect(proj.ok).toBe(true);
    if (proj.ok) {
      expect(proj.result).toBeCloseTo(78, 1);
    }
  });

  it('executes combined batch-metrics requests cleanly through FitQuestWorkerClient fallback', async () => {
    const client = new FitQuestWorkerClient({ fallback: runComputeTask });
    const result = await client.execute<unknown, BatchMetricsResult>('batch-metrics', {
      biometrics: { weightKg: 74, heightCm: 175, waistCm: 84 },
      pace: { splitsSeconds: [310, 315, 308] },
      percentile: { score: 900, allScores: [500, 700, 850] },
      projection: { currentWeightKg: 74, targetWeightKg: 70, weeklyDeficitCalories: 1925 },
    });

    expect(result.biometrics?.bmi).toBeGreaterThan(20);
    expect(result.paceStdSeconds).toBeGreaterThan(0);
    expect(result.percentileRank).toBe(100);
    expect(result.projectedWeightKg).toBeLessThan(74);
  });

  it('returns ok:false gracefully on invalid payload instead of crashing the worker', () => {
    const res = handleWorkerRequest({
      id: 'bad',
      type: 'biometrics',
      payload: null,
    });
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error.length).toBeGreaterThan(0);
    }
  });
});
