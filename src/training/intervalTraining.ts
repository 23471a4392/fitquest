export interface IntervalProtocol {
  protocolName: string;
  totalIntervals: number;
  workIntervalMinutes: number;
  restIntervalMinutes: number;
  targetIntensityPercentVO2Max: number;
  targetCadenceSpm: number;
  restType: 'active_jog' | 'complete_rest';
}

export const INTERVAL_PROTOCOLS: Record<string, IntervalProtocol> = {
  norwegian_4x4: {
    protocolName: 'Norwegian 4x4 VO2 Max Protocol',
    totalIntervals: 4,
    workIntervalMinutes: 4.0,
    restIntervalMinutes: 3.0,
    targetIntensityPercentVO2Max: 92,
    targetCadenceSpm: 182,
    restType: 'active_jog',
  },
  classic_800s: {
    protocolName: 'Yasso 800m Marathon Predictor Repeats',
    totalIntervals: 8,
    workIntervalMinutes: 3.2,
    restIntervalMinutes: 3.2,
    targetIntensityPercentVO2Max: 88,
    targetCadenceSpm: 180,
    restType: 'active_jog',
  },
  tabata_sprints: {
    protocolName: 'Micro-Burst Anaerobic Tabata',
    totalIntervals: 8,
    workIntervalMinutes: 0.33,
    restIntervalMinutes: 0.17,
    targetIntensityPercentVO2Max: 100,
    targetCadenceSpm: 195,
    restType: 'complete_rest',
  },
  threshold_cruise_miles: {
    protocolName: 'Jack Daniels Lactate Cruise Repeats',
    totalIntervals: 4,
    workIntervalMinutes: 6.0,
    restIntervalMinutes: 1.0,
    targetIntensityPercentVO2Max: 86,
    targetCadenceSpm: 176,
    restType: 'active_jog',
  },
  hill_power_repeats: {
    protocolName: 'Incline Neuromuscular Power Hills',
    totalIntervals: 6,
    workIntervalMinutes: 1.5,
    restIntervalMinutes: 2.0,
    targetIntensityPercentVO2Max: 95,
    targetCadenceSpm: 186,
    restType: 'active_jog',
  },
};

export function getIntervalDetails(protocolKey: string): IntervalProtocol {
  return INTERVAL_PROTOCOLS[protocolKey] || INTERVAL_PROTOCOLS.norwegian_4x4;
}

export interface IntervalSessionSummary {
  protocolName: string;
  totalWorkMinutes: number;
  totalRestMinutes: number;
  totalSessionMinutes: number;
  workToRestRatio: number;
}

/**
 * Computes exact work, rest, and warmup/cooldown session totals for any interval protocol.
 */
export function computeIntervalSessionSummary(
  protocolKey: string,
  warmupMinutes = 10,
  cooldownMinutes = 8
): IntervalSessionSummary {
  const protocol = getIntervalDetails(protocolKey);
  const safeWarmup = Math.max(0, Number.isFinite(warmupMinutes) ? warmupMinutes : 10);
  const safeCooldown = Math.max(0, Number.isFinite(cooldownMinutes) ? cooldownMinutes : 8);

  const totalWorkMinutes = Number((protocol.totalIntervals * protocol.workIntervalMinutes).toFixed(2));
  const restSegments = Math.max(0, protocol.totalIntervals - 1);
  const totalRestMinutes = Number((restSegments * protocol.restIntervalMinutes).toFixed(2));
  const totalSessionMinutes = Number(
    (safeWarmup + totalWorkMinutes + totalRestMinutes + safeCooldown).toFixed(2)
  );
  const workToRestRatio =
    totalRestMinutes > 0 ? Number((totalWorkMinutes / totalRestMinutes).toFixed(2)) : totalWorkMinutes;

  return {
    protocolName: protocol.protocolName,
    totalWorkMinutes,
    totalRestMinutes,
    totalSessionMinutes,
    workToRestRatio,
  };
}

export interface PyramidStep {
  rep: number;
  workMinutes: number;
  restMinutes: number;
}

/**
 * Builds a symmetric pyramid interval progression scaling up to peakMinutes and back down.
 */
export function buildPyramidIntervals(peakMinutes = 4, stepMinutes = 1): PyramidStep[] {
  const safePeak = Math.max(1, Number.isFinite(peakMinutes) ? peakMinutes : 4);
  const safeStep = Math.max(0.5, Number.isFinite(stepMinutes) ? stepMinutes : 1);

  const ascending: number[] = [];
  for (let d = safeStep; d <= safePeak + 1e-9; d += safeStep) {
    ascending.push(Number(d.toFixed(2)));
  }
  const descending = ascending.slice(0, -1).reverse();
  const sequence = [...ascending, ...descending];

  return sequence.map((workMinutes, index) => ({
    rep: index + 1,
    workMinutes,
    restMinutes: index < sequence.length - 1 ? Number((workMinutes * 0.5).toFixed(2)) : 0,
  }));
}
