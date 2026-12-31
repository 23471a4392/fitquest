// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { generate12WeekPlan } from '../src/training/periodizationPlans';

describe('12-Week Periodized Race Blueprints', () => {
  it('differentiates Half Marathon vs Marathon base and total mileage', () => {
    const hm = generate12WeekPlan('Half Marathon');
    const full = generate12WeekPlan('Marathon');
    expect(full.totalPlanMileageKm).toBeGreaterThan(hm.totalPlanMileageKm ?? 0);
    expect(full.peakWeeklyMileageKm).toBeGreaterThan(hm.peakWeeklyMileageKm ?? 0);
    expect(hm.weeks[11].weeklyMileageKm).toBeLessThan(hm.weeks[9].weeklyMileageKm);
  });

  it('includes cutback recovery weeks at week 4 and 8 and honors custom base mileage', () => {
    const plan = generate12WeekPlan('10K', 40);
    expect(plan.weeks[3].weeklyMileageKm).toBeLessThan(plan.weeks[2].weeklyMileageKm);
    expect(plan.weeks[7].weeklyMileageKm).toBeLessThan(plan.weeks[6].weeklyMileageKm);
    expect(plan.weeks[0].weeklyMileageKm).toBe(42);
  });
});
