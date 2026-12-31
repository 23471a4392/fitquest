export type RenderQualityTier = 'high' | 'medium' | 'low';

export interface FrameBudgetSnapshot {
  sampleCount: number;
  averageFrameMs: number;
  p95FrameMs: number;
  averageFps: number;
  droppedFrameRate: number;
  qualityTier: RenderQualityTier;
}

export interface QualityPreset {
  tier: RenderQualityTier;
  maxParticles: number;
  devicePixelRatioCap: number;
  enableWeatherEffects: boolean;
  enablePostShake: boolean;
}

export const QUALITY_PRESETS: Record<RenderQualityTier, QualityPreset> = {
  high: {
    tier: 'high',
    maxParticles: 240,
    devicePixelRatioCap: 2,
    enableWeatherEffects: true,
    enablePostShake: true,
  },
  medium: {
    tier: 'medium',
    maxParticles: 120,
    devicePixelRatioCap: 1.5,
    enableWeatherEffects: true,
    enablePostShake: false,
  },
  low: {
    tier: 'low',
    maxParticles: 48,
    devicePixelRatioCap: 1,
    enableWeatherEffects: false,
    enablePostShake: false,
  },
};

export class FrameBudgetMonitor {
  private readonly samples: number[] = [];
  private readonly maxSamples: number;
  private readonly targetFrameMs: number;
  private readonly dropThresholdMs: number;
  private currentTier: RenderQualityTier = 'high';
  private consecutiveSlowTicks = 0;
  private consecutiveFastTicks = 0;

  constructor(options?: { maxSamples?: number; targetFps?: number }) {
    this.maxSamples = options?.maxSamples ?? 60;
    const targetFps = options?.targetFps ?? 60;
    this.targetFrameMs = 1000 / targetFps;
    this.dropThresholdMs = this.targetFrameMs * 1.5;
  }

  public recordFrame(deltaMs: number): FrameBudgetSnapshot {
    const safeDelta = Number.isFinite(deltaMs) ? Math.min(250, Math.max(0.5, deltaMs)) : this.targetFrameMs;
    this.samples.push(safeDelta);
    if (this.samples.length > this.maxSamples) {
      this.samples.shift();
    }

    const snapshot = this.getSnapshot();
    this.updateQualityTier(snapshot.averageFrameMs);
    return {
      ...snapshot,
      qualityTier: this.currentTier,
    };
  }

  public getSnapshot(): FrameBudgetSnapshot {
    if (this.samples.length === 0) {
      return {
        sampleCount: 0,
        averageFrameMs: this.targetFrameMs,
        p95FrameMs: this.targetFrameMs,
        averageFps: Math.round(1000 / this.targetFrameMs),
        droppedFrameRate: 0,
        qualityTier: this.currentTier,
      };
    }

    const sum = this.samples.reduce((acc, v) => acc + v, 0);
    const avgMs = sum / this.samples.length;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const p95Index = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
    const p95Ms = sorted[p95Index];
    const dropped = this.samples.filter((v) => v > this.dropThresholdMs).length;

    return {
      sampleCount: this.samples.length,
      averageFrameMs: Math.round(avgMs * 100) / 100,
      p95FrameMs: Math.round(p95Ms * 100) / 100,
      averageFps: Math.min(240, Math.round(1000 / avgMs)),
      droppedFrameRate: Math.round((dropped / this.samples.length) * 1000) / 1000,
      qualityTier: this.currentTier,
    };
  }

  public getQualityPreset(): QualityPreset {
    return QUALITY_PRESETS[this.currentTier];
  }

  public reset(): void {
    this.samples.length = 0;
    this.currentTier = 'high';
    this.consecutiveSlowTicks = 0;
    this.consecutiveFastTicks = 0;
  }

  private updateQualityTier(avgFrameMs: number): void {
    if (this.samples.length < 10) return;

    if (avgFrameMs > this.targetFrameMs * 1.45) {
      this.consecutiveSlowTicks += 1;
      this.consecutiveFastTicks = 0;
      if (this.consecutiveSlowTicks >= 8) {
        this.currentTier = this.currentTier === 'high' ? 'medium' : 'low';
        this.consecutiveSlowTicks = 0;
      }
      return;
    }

    if (avgFrameMs < this.targetFrameMs * 1.15) {
      this.consecutiveFastTicks += 1;
      this.consecutiveSlowTicks = 0;
      if (this.consecutiveFastTicks >= 20) {
        this.currentTier = this.currentTier === 'low' ? 'medium' : 'high';
        this.consecutiveFastTicks = 0;
      }
      return;
    }

    this.consecutiveSlowTicks = 0;
    this.consecutiveFastTicks = 0;
  }
}
