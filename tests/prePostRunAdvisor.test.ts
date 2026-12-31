// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  getPostRunRecoveryTimeline,
  getPreRunFuelingTimeline,
} from '../src/coaching/prePostRunAdvisor';

describe('Pre- & Post-Run Fueling Advisor', () => {
  it('scales pre-run carb targets with athlete body weight and race distance', () => {
    const shortEasy = getPreRunFuelingTimeline(60, 5);
    const halfMarathon = getPreRunFuelingTimeline(80, 21.1);
    expect(shortEasy.length).toBe(3);
    expect(halfMarathon[0].targetCarbsGrams).toBeGreaterThan(shortEasy[0].targetCarbsGrams);
  });

  it('produces complete 4-stage post-run recovery timeline scaled by intensity', () => {
    const easy = getPostRunRecoveryTimeline(70, 'easy');
    const hard = getPostRunRecoveryTimeline(70, 'hard');
    expect(hard.length).toBe(4);
    expect(hard[1].targetCarbsGrams).toBeGreaterThan(easy[1].targetCarbsGrams);
    expect(hard[1].targetProteinGrams).toBeGreaterThanOrEqual(20);
  });
});
