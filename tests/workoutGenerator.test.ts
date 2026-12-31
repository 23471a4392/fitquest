// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  buildIntervalStructure,
  generatePersonalizedWorkout,
  generateWeeklyMicrocycle,
} from '../src/training/workoutGenerator';

describe('Personalized Workout & Microcycle Generator', () => {
  it('scales interval reps, duration, and distance by athlete level', () => {
    expect(buildIntervalStructure('advanced').reps).toBeGreaterThan(
      buildIntervalStructure('beginner').reps
    );
    const beg = generatePersonalizedWorkout('beginner', 10, 'speed', 'w1');
    const adv = generatePersonalizedWorkout('advanced', 21.1, 'speed', 'w2');
    expect(adv.estimatedDistanceKm).toBeGreaterThan(beg.estimatedDistanceKm);
    expect(adv.difficultyScore).toBeGreaterThan(beg.difficultyScore);
    expect(beg.id).toBe('w1');
  });

  it('generates a balanced 7-day microcycle with rest days and Sunday long run', () => {
    const cycle = generateWeeklyMicrocycle('intermediate', 15);
    expect(cycle.length).toBe(7);
    expect(cycle[0].session).toBe('Rest & Mobility');
    expect(typeof cycle[6].session).toBe('object');
  });
});
