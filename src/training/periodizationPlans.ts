export interface TrainingWeek {
  weekNumber: number;
  phase: 'Base Phase' | 'Build Phase' | 'Peak Phase' | 'Taper Phase';
  weeklyMileageKm: number;
  keyWorkouts: string[];
  focus: string;
}

export interface PeriodizedPlan {
  planName: string;
  targetRace: '5K' | '10K' | 'Half Marathon' | 'Marathon';
  totalWeeks: number;
  totalPlanMileageKm?: number;
  peakWeeklyMileageKm?: number;
  weeks: TrainingWeek[];
}

export function generate12WeekPlan(
  targetRace: '5K' | '10K' | 'Half Marathon' | 'Marathon',
  customBaseMileageKm?: number
): PeriodizedPlan {
  const weeks: TrainingWeek[] = [];
  const defaultBase =
    targetRace === '5K' ? 18 : targetRace === '10K' ? 30 : targetRace === 'Half Marathon' ? 42 : 55;
  const baseMileage =
    customBaseMileageKm !== undefined && Number.isFinite(customBaseMileageKm) && customBaseMileageKm >= 10
      ? customBaseMileageKm
      : defaultBase;

  for (let w = 1; w <= 12; w++) {
    let phase: TrainingWeek['phase'] = 'Base Phase';
    let multiplier = 1.0 + w * 0.06;

    if (w <= 4) phase = 'Base Phase';
    else if (w <= 8) phase = 'Build Phase';
    else if (w <= 10) phase = 'Peak Phase';
    else {
      phase = 'Taper Phase';
      multiplier = 0.72 - (w - 11) * 0.22;
    }

    if (w === 4 || w === 8) multiplier *= 0.78;

    weeks.push({
      weekNumber: w,
      phase,
      weeklyMileageKm: Math.round(baseMileage * multiplier),
      keyWorkouts:
        phase === 'Taper Phase'
          ? ['Tuesday: Short Race-Pace Strides', 'Thursday: Easy Shakeout Jog', 'Sunday: Race / Final Tune-Up']
          : [
              'Tuesday: Threshold Tempo Intervals',
              'Thursday: Aerobic Cadence Run with Strides',
              'Sunday: Progressive Long Run',
            ],
      focus:
        phase === 'Base Phase'
          ? 'Mitochondrial density and aerobic efficiency'
          : phase === 'Build Phase'
          ? 'Lactate threshold and VO2 max stamina'
          : phase === 'Peak Phase'
          ? 'Race pace specificity and mental resilience'
          : 'Supercompensation and glycogen topping',
    });
  }

  const totalPlanMileageKm = weeks.reduce((sum, w) => sum + w.weeklyMileageKm, 0);
  const peakWeeklyMileageKm = Math.max(...weeks.map((w) => w.weeklyMileageKm));

  return {
    planName: `${targetRace} Championship 12-Week Blueprint`,
    targetRace,
    totalWeeks: 12,
    totalPlanMileageKm,
    peakWeeklyMileageKm,
    weeks,
  };
}
