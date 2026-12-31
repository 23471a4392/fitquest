export interface HydrationSlot {
  time: string;
  hour24: number;
  volumeMl: number;
  type: string;
  phase: 'morning' | 'pre_run' | 'intra_run' | 'post_run' | 'daily' | 'evening';
  instructions: string;
}

export interface DailyHydrationPlan {
  slots: HydrationSlot[];
  totalVolumeMl: number;
  totalVolumeLiters: number;
  estimatedSodiumMg: number;
  workoutHour: number;
}

function formatHour(hour: number): string {
  const normalized = ((Math.floor(hour) % 24) + 24) % 24;
  const mins = Math.round((hour - Math.floor(hour)) * 60);
  const mm = mins === 60 ? 0 : mins;
  const hh = mins === 60 ? (normalized + 1) % 24 : normalized;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function generateDailyHydrationSchedule(
  workoutHour = 7,
  bodyWeightKg = 70,
  ambientTempC = 20
): HydrationSlot[] {
  const safeWorkoutHour = Number.isFinite(workoutHour)
    ? Math.max(5, Math.min(20, workoutHour))
    : 7;
  const safeWeight = Number.isFinite(bodyWeightKg) && bodyWeightKg > 0 ? bodyWeightKg : 70;
  const weightScale = Math.max(0.75, Math.min(1.5, safeWeight / 70));
  const heatScale = ambientTempC > 22 ? Math.min(1.5, 1 + (ambientTempC - 22) * 0.03) : 1;

  const wakeHour = Math.max(5, safeWorkoutHour - 0.5);
  const midMorningHour = Math.min(21, safeWorkoutHour + 3.5);
  const afternoonHour = Math.min(20, Math.max(15, safeWorkoutHour + 6));
  const dinnerHour = Math.min(21, Math.max(18.5, safeWorkoutHour + 11));

  const slots: HydrationSlot[] = [
    {
      time: `${formatHour(wakeHour)} (Wake-up)`,
      hour24: wakeHour,
      volumeMl: Math.round(500 * weightScale),
      type: 'Water + Pinch of Sea Salt',
      phase: 'morning',
      instructions: 'Rehydrate overnight respiratory fluid deficit.',
    },
    {
      time: `${formatHour(safeWorkoutHour)} - ${formatHour(safeWorkoutHour + 1)} (Run)`,
      hour24: safeWorkoutHour,
      volumeMl: Math.round(500 * weightScale * heatScale),
      type: 'Isotonic Electrolyte Drink',
      phase: 'intra_run',
      instructions: 'Sip 125ml every 15 minutes during training.',
    },
    {
      time: `${formatHour(safeWorkoutHour + 1.5)} (Post-Workout)`,
      hour24: safeWorkoutHour + 1.5,
      volumeMl: Math.round(500 * weightScale * heatScale),
      type: 'Recovery Smoothie / Water',
      phase: 'post_run',
      instructions: 'Replace remaining sweat loss within 60 minutes.',
    },
    {
      time: `${formatHour(midMorningHour)} (Mid-Block)`,
      hour24: midMorningHour,
      volumeMl: Math.round(400 * weightScale),
      type: 'Pure Water',
      phase: 'daily',
      instructions: 'Maintain cellular hydration between meals.',
    },
    {
      time: '13:00 (Lunch)',
      hour24: 13,
      volumeMl: Math.round(350 * weightScale),
      type: 'Water with Lemon',
      phase: 'daily',
      instructions: 'Aid digestive enzymatic secretions.',
    },
    {
      time: `${formatHour(afternoonHour)} (Afternoon)`,
      hour24: afternoonHour,
      volumeMl: Math.round(400 * weightScale),
      type: 'Green Tea or Water',
      phase: 'daily',
      instructions: 'Sustain afternoon mental focus and plasma volume.',
    },
    {
      time: `${formatHour(dinnerHour)} (Evening)`,
      hour24: dinnerHour,
      volumeMl: Math.round(350 * weightScale),
      type: 'Water',
      phase: 'evening',
      instructions: 'Avoid excess fluids right before bed to prevent nocturia.',
    },
  ];
  return slots.sort((a, b) => a.hour24 - b.hour24);
}

export function buildDailyHydrationPlan(
  workoutHour = 7,
  bodyWeightKg = 70,
  ambientTempC = 20
): DailyHydrationPlan {
  const slots = generateDailyHydrationSchedule(workoutHour, bodyWeightKg, ambientTempC);
  const totalVolumeMl = slots.reduce((sum, s) => sum + s.volumeMl, 0);
  const sodiumBoost = ambientTempC > 22 ? Math.round((ambientTempC - 22) * 35) : 0;

  return {
    slots,
    totalVolumeMl,
    totalVolumeLiters: Math.round((totalVolumeMl / 1000) * 100) / 100,
    estimatedSodiumMg: 900 + sodiumBoost,
    workoutHour: Math.max(5, Math.min(20, workoutHour)),
  };
}
