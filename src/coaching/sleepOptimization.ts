export interface SleepProtocol {
  optimalBedtime: string;
  targetDurationHours: number;
  caffeineCurfewTime: string;
  screenOffTime: string;
  sleepHygieneChecklist: { rule: string; rationale: string }[];
  supplementsForSleep: string[];
}

export interface SleepReadinessEvaluation {
  sleepDebtHours: number;
  readinessScore: number;
  tier: 'Optimal' | 'Moderate Debt' | 'High Debt';
  advice: string;
}

function formatClock(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(wrapped / 60);
  const mm = wrapped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

export function generateSleepProtocol(
  trainingLoadHigh = true,
  wakeTimeHour = 6.75
): SleepProtocol {
  const safeWake = Number.isFinite(wakeTimeHour) ? Math.max(4, Math.min(11, wakeTimeHour)) : 6.75;
  const targetDurationHours = trainingLoadHigh ? 8.5 : 7.5;
  const wakeMin = safeWake * 60;
  const bedMin = wakeMin - targetDurationHours * 60;

  return {
    optimalBedtime: `${formatClock(bedMin - 15)} - ${formatClock(bedMin + 15)}`,
    targetDurationHours,
    caffeineCurfewTime: formatClock(bedMin - 10 * 60),
    screenOffTime: formatClock(bedMin - 60),
    sleepHygieneChecklist: [
      {
        rule: 'Darkness: 100% Blackout curtains or sleep mask',
        rationale: 'Suppresses pineal gland light leakage, maximizing endogenous melatonin secretion.',
      },
      {
        rule: 'Room Temperature: 18°C (65°F)',
        rationale: 'Core body temperature must drop by ~1°C to initiate deep slow-wave stage 3 sleep.',
      },
      {
        rule: 'Caffeine Curfew: 10 hours before bed',
        rationale: 'Adenosine receptor blockade has a 5-7 hour half-life, fragmenting REM architecture.',
      },
      {
        rule: 'Blue Light Filter: No screens 60 mins before sleep',
        rationale: 'Short-wavelength blue light suppresses melatonin release for up to 3 hours.',
      },
    ],
    supplementsForSleep: [
      'Magnesium Bisglycinate (300mg)',
      'L-Theanine (200mg)',
      'Tart Cherry Juice Extract (500mg)',
    ],
  };
}

export function evaluateSleepReadiness(
  actualSleepHours: number,
  targetSleepHours = 8.0,
  nightAwakenings = 0
): SleepReadinessEvaluation {
  const safeActual = Number.isFinite(actualSleepHours) ? Math.max(0, Math.min(14, actualSleepHours)) : 7;
  const safeTarget = Number.isFinite(targetSleepHours) ? Math.max(5, Math.min(12, targetSleepHours)) : 8;
  const safeWakes = Math.max(0, Math.floor(nightAwakenings));

  const sleepDebtHours = Math.max(0, Math.round((safeTarget - safeActual) * 10) / 10);
  const rawScore = (safeActual / safeTarget) * 100 - safeWakes * 6;
  const readinessScore = Math.max(0, Math.min(100, Math.round(rawScore)));

  let tier: SleepReadinessEvaluation['tier'] = 'Optimal';
  let advice = 'Full neural and hormonal recovery achieved; green light for quality sessions.';

  if (sleepDebtHours >= 2 || readinessScore < 65) {
    tier = 'High Debt';
    advice = 'Significant sleep debt detected. Replace intense intervals with Zone 1 recovery and aim for a 20m nap.';
  } else if (sleepDebtHours >= 0.7 || readinessScore < 85) {
    tier = 'Moderate Debt';
    advice = 'Mild sleep shortfall. Move bedtime 45 minutes earlier tonight and avoid late caffeine.';
  }

  return { sleepDebtHours, readinessScore, tier, advice };
}
