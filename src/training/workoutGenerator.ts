export interface WorkoutStep {
  name: string;
  durationMinutes: number;
  distanceMeters?: number;
  targetHeartRateZone: 1 | 2 | 3 | 4 | 5;
  targetPaceDescription: string;
  instructions: string;
}

export type WorkoutCategory = 'recovery' | 'base' | 'tempo' | 'intervals' | 'long_run' | 'hills';

export interface GeneratedWorkout {
  id: string;
  title: string;
  category: WorkoutCategory;
  totalDurationMinutes: number;
  estimatedDistanceKm: number;
  difficultyScore: number;
  description: string;
  warmup: WorkoutStep[];
  mainSet: WorkoutStep[];
  cooldown: WorkoutStep[];
  coachingTips: string[];
}

export interface MicrocycleDay {
  day: string;
  session: GeneratedWorkout | 'Rest & Mobility';
}

export function buildIntervalStructure(
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced'
): { reps: number; workMeters: number; restSeconds: number } {
  if (fitnessLevel === 'advanced') return { reps: 8, workMeters: 800, restSeconds: 90 };
  if (fitnessLevel === 'intermediate') return { reps: 6, workMeters: 600, restSeconds: 105 };
  return { reps: 4, workMeters: 400, restSeconds: 120 };
}

export function generatePersonalizedWorkout(
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced',
  goalDistanceKm: number,
  targetType: 'endurance' | 'speed' | 'fat_burn' | 'recovery',
  idSeed?: string
): GeneratedWorkout {
  const safeGoal = Number.isFinite(goalDistanceKm) ? Math.max(3, Math.min(60, goalDistanceKm)) : 10;
  const levelScale = fitnessLevel === 'advanced' ? 1.25 : fitnessLevel === 'intermediate' ? 1.0 : 0.78;

  let title = 'Aerobic Base Run';
  let cat: WorkoutCategory = 'base';
  let duration = Math.round(38 * levelScale);
  let dist = Math.round(safeGoal * 0.55 * levelScale * 10) / 10;

  if (targetType === 'recovery') {
    title = 'Gentle Recovery Flush Jog';
    cat = 'recovery';
    duration = Math.round(28 * levelScale);
    dist = Math.round(Math.max(2.5, safeGoal * 0.35 * levelScale) * 10) / 10;
  } else if (targetType === 'speed') {
    const struct = buildIntervalStructure(fitnessLevel);
    title = `VO2 Max ${struct.reps}x${struct.workMeters}m Track Repeats`;
    cat = 'intervals';
    duration = Math.round(44 * levelScale);
    dist = Math.round(((struct.reps * struct.workMeters) / 1000 + 2.5) * 10) / 10;
  } else if (targetType === 'fat_burn') {
    title = 'Lactate Threshold Tempo Run';
    cat = 'tempo';
    duration = Math.round(42 * levelScale);
    dist = Math.round(Math.max(4, safeGoal * 0.65 * levelScale) * 10) / 10;
  } else if (safeGoal >= 10) {
    title = 'Progressive Long Run';
    cat = 'long_run';
    duration = Math.round(Math.min(150, 52 + safeGoal * 1.9) * levelScale);
    dist = Math.round(Math.min(35, safeGoal * 0.85 * levelScale) * 10) / 10;
  }

  let targetHRZone: 1 | 2 | 3 | 4 | 5 = 2;
  if (cat === 'intervals') targetHRZone = 4;
  else if (cat === 'tempo') targetHRZone = 3;
  else if (cat === 'recovery') targetHRZone = 1;

  const mainMinutes = Math.max(12, duration - 20);
  const mainSet: WorkoutStep[] =
    cat === 'intervals'
      ? (() => {
          const struct = buildIntervalStructure(fitnessLevel);
          return [
            {
              name: `${struct.reps}x${struct.workMeters}m Hard Repeats`,
              durationMinutes: mainMinutes,
              distanceMeters: struct.reps * struct.workMeters,
              targetHeartRateZone: 4,
              targetPaceDescription: '5K Race Pace',
              instructions: `Complete ${struct.reps} crisp reps with ${struct.restSeconds}s easy jog recovery between repeats.`,
            },
          ];
        })()
      : [
          {
            name: 'Target Pace Running Block',
            durationMinutes: mainMinutes,
            distanceMeters: Math.round(dist * 1000 * 0.7),
            targetHeartRateZone: targetHRZone,
            targetPaceDescription:
              cat === 'tempo' ? 'Comfortably Hard Tempo' : cat === 'recovery' ? 'Very Easy Shuffle' : 'Aerobic Endurance Pace',
            instructions: 'Maintain upright posture, quick 175-180 spm cadence, and relaxed shoulders.',
          },
        ];

  return {
    id: idSeed ?? `wo_${cat}_${fitnessLevel}_${Date.now()}`,
    title,
    category: cat,
    totalDurationMinutes: duration,
    estimatedDistanceKm: dist,
    difficultyScore:
      (fitnessLevel === 'advanced' ? 8 : fitnessLevel === 'intermediate' ? 6 : 4) +
      (cat === 'intervals' ? 1 : cat === 'recovery' ? -2 : 0),
    description: 'Scientifically structured running session targeting optimal cardiovascular adaptations.',
    warmup: [
      {
        name: 'Dynamic Leg Swings & High Knees',
        durationMinutes: 5,
        targetHeartRateZone: 1,
        targetPaceDescription: 'Brisk Walk',
        instructions: 'Activate glutes, hamstrings, and calves through progressive range of motion.',
      },
      {
        name: 'Easy Aerobic Shuffle',
        durationMinutes: 10,
        targetHeartRateZone: 2,
        targetPaceDescription: 'Conversational Pace',
        instructions: 'Gradually raise core body temperature and prime muscle elasticity.',
      },
    ],
    mainSet,
    cooldown: [
      {
        name: 'Easy Jog to Walk',
        durationMinutes: 5,
        targetHeartRateZone: 1,
        targetPaceDescription: 'Very Slow Walk',
        instructions: 'Facilitate venous blood return and metabolize residual lactate.',
      },
    ],
    coachingTips: [
      'Focus on midfoot landing underneath your center of gravity.',
      'Breathe rhythmically with a 3:3 or 2:2 footstrike pattern.',
      'Sip 150ml water immediately following cooldown.',
    ],
  };
}

export function generateWeeklyMicrocycle(
  fitnessLevel: 'beginner' | 'intermediate' | 'advanced',
  goalDistanceKm: number
): MicrocycleDay[] {
  return [
    { day: 'Monday', session: 'Rest & Mobility' },
    { day: 'Tuesday', session: generatePersonalizedWorkout(fitnessLevel, goalDistanceKm, 'speed', 'mc_tue') },
    { day: 'Wednesday', session: generatePersonalizedWorkout(fitnessLevel, goalDistanceKm, 'recovery', 'mc_wed') },
    { day: 'Thursday', session: generatePersonalizedWorkout(fitnessLevel, goalDistanceKm, 'fat_burn', 'mc_thu') },
    { day: 'Friday', session: 'Rest & Mobility' },
    { day: 'Saturday', session: generatePersonalizedWorkout(fitnessLevel, goalDistanceKm, 'recovery', 'mc_sat') },
    { day: 'Sunday', session: generatePersonalizedWorkout(fitnessLevel, goalDistanceKm, 'endurance', 'mc_sun') },
  ];
}
