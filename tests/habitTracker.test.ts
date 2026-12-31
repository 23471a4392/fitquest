// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ATHLETIC_HABITS,
  addCustomHabit,
  calculateHabitScore,
  completeHabit,
  getHabitsByCategory,
  getStreakSummary,
  resetMissedHabit,
} from '../src/coaching/habitTracker';

describe('Athletic Habit Tracker & Streak Engine', () => {
  it('increments streaks idempotently when completed and resets when missed', () => {
    const once = completeHabit(DEFAULT_ATHLETIC_HABITS, 'hab_morning_water');
    const twice = completeHabit(once, 'hab_morning_water');
    expect(once.find((h) => h.id === 'hab_morning_water')?.streakDays).toBe(8);
    expect(twice.find((h) => h.id === 'hab_morning_water')?.streakDays).toBe(8);

    const reset = resetMissedHabit(twice, 'hab_morning_water');
    expect(reset.find((h) => h.id === 'hab_morning_water')?.streakDays).toBe(0);
    expect(reset.find((h) => h.id === 'hab_morning_water')?.completedToday).toBe(false);
  });

  it('adds custom habits, filters by category, and summarizes streaks', () => {
    const updated = addCustomHabit(DEFAULT_ATHLETIC_HABITS, {
      name: 'Electrolyte Check',
      category: 'hydration',
      cue: 'After lunch',
      routine: 'Drink 250ml mineral water',
      reward: 'Zero afternoon headache',
    });
    expect(updated.length).toBe(DEFAULT_ATHLETIC_HABITS.length + 1);
    expect(getHabitsByCategory(updated, 'hydration').length).toBe(2);

    const summary = getStreakSummary(completeHabit(updated, 'hab_sleep_curfew'));
    expect(summary.completedTodayCount).toBe(1);
    expect(summary.longestStreakDays).toBe(12);
    expect(calculateHabitScore([])).toBe(0);
  });
});
