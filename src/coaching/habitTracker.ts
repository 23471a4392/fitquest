export type HabitCategory = 'hydration' | 'nutrition' | 'sleep' | 'mobility';

export interface AthleticHabit {
  id: string;
  name: string;
  category: HabitCategory;
  streakDays: number;
  cue: string;
  routine: string;
  reward: string;
  targetDaysPerWeek?: number;
  completedToday?: boolean;
}

export interface HabitStreakSummary {
  totalHabits: number;
  completedTodayCount: number;
  longestStreakDays: number;
  averageStreakDays: number;
  score: number;
  categoryBreakdown: Record<HabitCategory, number>;
}

export const DEFAULT_ATHLETIC_HABITS: AthleticHabit[] = [
  {
    id: 'hab_morning_water',
    name: '500ml Morning Hydration Glass',
    category: 'hydration',
    streakDays: 7,
    cue: 'Immediately upon standing up out of bed',
    routine: 'Drink 500ml room-temperature water with a pinch of mineral salt',
    reward: 'Immediate cognitive clarity and optimal blood plasma volume',
    targetDaysPerWeek: 7,
    completedToday: false,
  },
  {
    id: 'hab_post_run_protein',
    name: '30g Post-Run Recovery Protein',
    category: 'nutrition',
    streakDays: 5,
    cue: 'Untying running shoes after a workout',
    routine: 'Blend whey or plant isolate with berries and water',
    reward: 'Halts muscle breakdown and jumpstarts glycogen synthesis',
    targetDaysPerWeek: 6,
    completedToday: false,
  },
  {
    id: 'hab_evening_stretch',
    name: '10-Minute Couch Stretch & Foam Roll',
    category: 'mobility',
    streakDays: 12,
    cue: 'Starting evening wind-down routine',
    routine: '2 minutes per hip flexor followed by calf foam rolling',
    reward: 'Pain-free knee joints and deep restorative sleep',
    targetDaysPerWeek: 7,
    completedToday: false,
  },
  {
    id: 'hab_sleep_curfew',
    name: 'Screen-Free Sleep Wind-Down',
    category: 'sleep',
    streakDays: 4,
    cue: '60 minutes before target bedtime',
    routine: 'Dim lights, switch phone to Do Not Disturb, and stretch lightly',
    reward: 'Deeper Stage 3 slow-wave sleep and stronger HRV rebound',
    targetDaysPerWeek: 7,
    completedToday: false,
  },
];

export function calculateHabitScore(habits: AthleticHabit[]): number {
  if (habits.length === 0) return 0;
  const totalDays = habits.reduce((acc, h) => acc + Math.max(0, h.streakDays), 0);
  return Math.min(100, Math.round((totalDays / (habits.length * 14)) * 100));
}

export function completeHabit(habits: AthleticHabit[], habitId: string): AthleticHabit[] {
  return habits.map((habit) => {
    if (habit.id !== habitId || habit.completedToday) return habit;
    return {
      ...habit,
      streakDays: Math.max(0, habit.streakDays) + 1,
      completedToday: true,
    };
  });
}

export function resetMissedHabit(habits: AthleticHabit[], habitId: string): AthleticHabit[] {
  return habits.map((habit) =>
    habit.id === habitId ? { ...habit, streakDays: 0, completedToday: false } : habit
  );
}

export function addCustomHabit(
  habits: AthleticHabit[],
  input: Omit<AthleticHabit, 'id' | 'streakDays' | 'completedToday'>
): AthleticHabit[] {
  const cleanName = input.name.trim();
  if (!cleanName) return habits;
  const newHabit: AthleticHabit = {
    ...input,
    name: cleanName,
    id: `hab_custom_${Date.now()}_${habits.length}`,
    streakDays: 0,
    completedToday: false,
  };
  return [...habits, newHabit];
}

export function getHabitsByCategory(
  habits: AthleticHabit[],
  category: HabitCategory
): AthleticHabit[] {
  return habits.filter((h) => h.category === category);
}

export function getStreakSummary(habits: AthleticHabit[]): HabitStreakSummary {
  const categoryBreakdown: Record<HabitCategory, number> = {
    hydration: 0,
    nutrition: 0,
    sleep: 0,
    mobility: 0,
  };

  let completedTodayCount = 0;
  let longestStreakDays = 0;
  let sumStreak = 0;

  for (const h of habits) {
    categoryBreakdown[h.category] += 1;
    if (h.completedToday) completedTodayCount += 1;
    const streak = Math.max(0, h.streakDays);
    if (streak > longestStreakDays) longestStreakDays = streak;
    sumStreak += streak;
  }

  return {
    totalHabits: habits.length,
    completedTodayCount,
    longestStreakDays,
    averageStreakDays: habits.length > 0 ? Math.round((sumStreak / habits.length) * 10) / 10 : 0,
    score: calculateHabitScore(habits),
    categoryBreakdown,
  };
}
