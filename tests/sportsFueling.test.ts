// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  SPORTS_FUELING_PROTOCOLS,
  buildCarbLoadingPlan,
  computeIntraRunGelSchedule,
  computeSweatMultiplier,
  getFuelingRecommendation,
  recommendFuelingFoods,
} from '../src/database/sportsFueling';

describe('Sports Fueling Protocols, Heat Scaling & Gel Scheduling', () => {
  it('scales fluid and sodium recommendations for hot humid conditions', () => {
    expect(Object.keys(SPORTS_FUELING_PROTOCOLS).length).toBe(4);
    const cool = getFuelingRecommendation(21.1, 70, { ambientTempC: 14, humidityPct: 40, intensity: 'easy' });
    const hot = getFuelingRecommendation(21.1, 70, { ambientTempC: 32, humidityPct: 80, intensity: 'race' });

    expect(computeSweatMultiplier(32, 80)).toBeGreaterThan(computeSweatMultiplier(14, 40));
    expect(hot.waterMl).toBeGreaterThan(cool.waterMl);
    expect(hot.sodiumMg).toBeGreaterThan(cool.sodiumMg);
    expect(hot.carbsNeededGrams).toBeGreaterThan(cool.carbsNeededGrams);
  });

  it('generates intra-run gel feed schedules only for runs >= 60 minutes', () => {
    expect(computeIntraRunGelSchedule(45, 70)).toEqual([]);
    const schedule = computeIntraRunGelSchedule(180, 70, 26);
    expect(schedule.length).toBeGreaterThanOrEqual(4);
    expect(schedule[0].minuteMark).toBe(30);
    expect(schedule.every((s) => s.carbsGrams > 0 && s.waterMl > 0)).toBe(true);
  });

  it('builds carb-loading plans and ranks healthy foods per race phase', () => {
    const plan = buildCarbLoadingPlan(3, 65);
    expect(plan.length).toBe(3);
    expect(plan[2].carbTargetGrams).toBeGreaterThan(plan[0].carbTargetGrams);

    const postFoods = recommendFuelingFoods('post_event', 5);
    expect(postFoods.length).toBe(5);
    expect(postFoods.every((f) => f.isHealthy)).toBe(true);
  });
});
