// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  estimateTotalMobilityMinutes,
  getAllMobilityFlows,
  getMobilityFlow,
} from '../src/training/mobilityRoutines';

describe('Mobility Routines Library', () => {
  it('provides dynamic, post-run, and recovery-day flows with duration totals', () => {
    expect(getAllMobilityFlows().length).toBe(3);
    expect(getMobilityFlow('recovery_day').id).toBe('rest_day_reset');
    expect(estimateTotalMobilityMinutes(getAllMobilityFlows())).toBe(27);
  });
});
