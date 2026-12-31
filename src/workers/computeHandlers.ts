import { computeAdvancedBiometrics, type BiometricsSummary } from '../analytics/biometricsCalculator';
import { computePaceStandardDeviation, computePercentileRank } from '../analytics/statisticalAnalysis';
import { predictNextMonthWeight } from '../analytics/trendPredictor';
import type {
  BatchMetricsPayload,
  BiometricsPayload,
  PaceStdPayload,
  PercentilePayload,
  WeightProjectionPayload,
  WorkerRequest,
  WorkerResponse,
} from './workerProtocol';

export interface BatchMetricsResult {
  biometrics?: BiometricsSummary;
  paceStdSeconds?: number;
  percentileRank?: number;
  projectedWeightKg?: number;
}

export function runComputeTask(request: WorkerRequest): unknown {
  switch (request.type) {
    case 'biometrics': {
      const p = request.payload as BiometricsPayload;
      return computeAdvancedBiometrics(p.weightKg, p.heightCm, p.waistCm, p.hipCm);
    }
    case 'pace-std': {
      const p = request.payload as PaceStdPayload;
      return computePaceStandardDeviation(Array.isArray(p.splitsSeconds) ? p.splitsSeconds : []);
    }
    case 'percentile-rank': {
      const p = request.payload as PercentilePayload;
      return computePercentileRank(p.score, Array.isArray(p.allScores) ? p.allScores : []);
    }
    case 'weight-projection': {
      const p = request.payload as WeightProjectionPayload;
      return predictNextMonthWeight(p.currentWeightKg, p.targetWeightKg, p.weeklyDeficitCalories);
    }
    case 'batch-metrics': {
      const p = request.payload as BatchMetricsPayload;
      const result: BatchMetricsResult = {};
      if (p.biometrics) {
        result.biometrics = computeAdvancedBiometrics(
          p.biometrics.weightKg,
          p.biometrics.heightCm,
          p.biometrics.waistCm,
          p.biometrics.hipCm
        );
      }
      if (p.pace) {
        result.paceStdSeconds = computePaceStandardDeviation(p.pace.splitsSeconds);
      }
      if (p.percentile) {
        result.percentileRank = computePercentileRank(p.percentile.score, p.percentile.allScores);
      }
      if (p.projection) {
        result.projectedWeightKg = predictNextMonthWeight(
          p.projection.currentWeightKg,
          p.projection.targetWeightKg,
          p.projection.weeklyDeficitCalories
        );
      }
      return result;
    }
  }
}

export function handleWorkerRequest(request: WorkerRequest): WorkerResponse {
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    const result = runComputeTask(request);
    const finishedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      id: request.id,
      ok: true,
      result,
      durationMs: Math.max(0, Math.round((finishedAt - startedAt) * 100) / 100),
    };
  } catch (err) {
    const finishedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      id: request.id,
      ok: false,
      error: err instanceof Error ? err.message : 'Worker compute error',
      durationMs: Math.max(0, Math.round((finishedAt - startedAt) * 100) / 100),
    };
  }
}
