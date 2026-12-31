export type ComputeTaskType =
  | 'biometrics'
  | 'pace-std'
  | 'percentile-rank'
  | 'weight-projection'
  | 'batch-metrics';

export interface BiometricsPayload {
  weightKg: number;
  heightCm: number;
  waistCm: number;
  hipCm?: number;
}

export interface PaceStdPayload {
  splitsSeconds: number[];
}

export interface PercentilePayload {
  score: number;
  allScores: number[];
}

export interface WeightProjectionPayload {
  currentWeightKg: number;
  targetWeightKg: number;
  weeklyDeficitCalories: number;
}

export interface BatchMetricsPayload {
  biometrics?: BiometricsPayload;
  pace?: PaceStdPayload;
  percentile?: PercentilePayload;
  projection?: WeightProjectionPayload;
}

export interface WorkerRequest<TPayload = unknown> {
  id: string;
  type: ComputeTaskType;
  payload: TPayload;
}

export interface WorkerSuccessResponse<TResult = unknown> {
  id: string;
  ok: true;
  result: TResult;
  durationMs: number;
}

export interface WorkerErrorResponse {
  id: string;
  ok: false;
  error: string;
  durationMs: number;
}

export type WorkerResponse<TResult = unknown> =
  | WorkerSuccessResponse<TResult>
  | WorkerErrorResponse;

export function isWorkerResponse(value: unknown): value is WorkerResponse {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.id === 'string' && typeof candidate.ok === 'boolean';
}
