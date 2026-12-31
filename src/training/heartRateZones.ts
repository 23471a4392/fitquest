export interface HeartRateZone {
  zone: 1 | 2 | 3 | 4 | 5;
  name: string;
  minBpm: number;
  maxBpm: number;
  percentageRange: string;
  physiologicalBenefits: string;
  fuelSource: string;
}

export interface ZoneDistributionItem {
  zone: 1 | 2 | 3 | 4 | 5;
  name: string;
  minutes: number;
  percent: number;
}

export function estimateMaxHeartRate(
  ageYears: number,
  formula: 'tanaka' | 'fox' | 'gellish' = 'tanaka'
): number {
  const safeAge = Number.isFinite(ageYears) ? Math.max(10, Math.min(100, ageYears)) : 30;
  if (formula === 'fox') return Math.round(220 - safeAge);
  if (formula === 'gellish') return Math.round(207 - 0.7 * safeAge);
  return Math.round(208 - 0.7 * safeAge);
}

export function calculateHeartRateZones(
  maxHeartRateBpm: number,
  restingHeartRateBpm = 60,
  method: 'karvonen' | 'percent_max' = 'karvonen'
): HeartRateZone[] {
  const safeMax = Number.isFinite(maxHeartRateBpm)
    ? Math.max(110, Math.min(230, maxHeartRateBpm))
    : 190;
  const safeRest = Number.isFinite(restingHeartRateBpm)
    ? Math.max(30, Math.min(safeMax - 20, restingHeartRateBpm))
    : 60;

  const zones: HeartRateZone[] = [];
  const ranges = [
    {
      zone: 1 as const,
      name: 'Active Recovery',
      minPct: 0.5,
      maxPct: 0.6,
      ben: 'Promotes blood circulation and metabolic waste clearance with zero fatigue.',
      fuel: '90% Fat / 10% Carbs',
    },
    {
      zone: 2 as const,
      name: 'Aerobic Base',
      minPct: 0.6,
      maxPct: 0.7,
      ben: 'Maximizes mitochondrial proliferation, capillary density, and stroke volume.',
      fuel: '75% Fat / 25% Carbs',
    },
    {
      zone: 3 as const,
      name: 'Tempo / Aerobic Power',
      minPct: 0.7,
      maxPct: 0.8,
      ben: 'Enhances glycogen storage capacity and steady-state pace sustainability.',
      fuel: '50% Fat / 50% Carbs',
    },
    {
      zone: 4 as const,
      name: 'Lactate Threshold',
      minPct: 0.8,
      maxPct: 0.9,
      ben: 'Improves muscular buffering capacity and shifts anaerobic threshold upward.',
      fuel: '20% Fat / 80% Carbs',
    },
    {
      zone: 5 as const,
      name: 'Anaerobic / VO2 Max',
      minPct: 0.9,
      maxPct: 1.0,
      ben: 'Maximizes peak oxygen uptake (VO2 max) and fast-twitch motor unit recruitment.',
      fuel: '95% Carbs / Phosphocreatine',
    },
  ];

  for (const r of ranges) {
    let minBpm = 0;
    let maxBpm = 0;

    if (method === 'karvonen') {
      const hrr = safeMax - safeRest;
      minBpm = Math.round(safeRest + hrr * r.minPct);
      maxBpm = Math.round(safeRest + hrr * r.maxPct);
    } else {
      minBpm = Math.round(safeMax * r.minPct);
      maxBpm = Math.round(safeMax * r.maxPct);
    }

    zones.push({
      zone: r.zone,
      name: r.name,
      minBpm,
      maxBpm,
      percentageRange: `${Math.round(r.minPct * 100)}% - ${Math.round(r.maxPct * 100)}%`,
      physiologicalBenefits: r.ben,
      fuelSource: r.fuel,
    });
  }

  return zones;
}

export function getZoneForHeartRate(
  bpm: number,
  zones: HeartRateZone[]
): HeartRateZone | null {
  if (!Number.isFinite(bpm) || zones.length === 0) return null;
  if (bpm < zones[0].minBpm) return zones[0];
  for (const z of zones) {
    if (bpm >= z.minBpm && bpm <= z.maxBpm) return z;
  }
  return zones[zones.length - 1];
}

export function computeTimeInZones(
  samplesBpm: number[],
  zones: HeartRateZone[],
  sampleIntervalSeconds = 1
): ZoneDistributionItem[] {
  const counts = new Map<1 | 2 | 3 | 4 | 5, number>();
  for (const z of zones) counts.set(z.zone, 0);

  let validSamples = 0;
  for (const bpm of samplesBpm) {
    const matched = getZoneForHeartRate(bpm, zones);
    if (!matched) continue;
    counts.set(matched.zone, (counts.get(matched.zone) ?? 0) + 1);
    validSamples += 1;
  }

  const safeInterval = Math.max(1, sampleIntervalSeconds);
  return zones.map((z) => {
    const sampleCount = counts.get(z.zone) ?? 0;
    return {
      zone: z.zone,
      name: z.name,
      minutes: Math.round(((sampleCount * safeInterval) / 60) * 10) / 10,
      percent: validSamples > 0 ? Math.round((sampleCount / validSamples) * 100) : 0,
    };
  });
}
