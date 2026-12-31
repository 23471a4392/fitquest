// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  buildWeightProjectionSeries,
  estimateWeeksToGoal,
  predictNextMonthWeight,
} from '../src/analytics/trendPredictor';

describe('Weight Trend Predictor & Metabolic Projection Series', () => {
  it('predicts 4-week progress and estimates weeks to reach target safely', () => {
    expect(predictNextMonthWeight(80, 72, 3850)).toBe(78);
    expect(estimateWeeksToGoal(80, 72, 3850)).toBe(16);
    expect(estimateWeeksToGoal(72, 72, 3850)).toBe(0);
    expect(estimateWeeksToGoal(80, 72, 0)).toBeNull();
  });

  it('clamps projection series cleanly at the goal weight', () => {
    const series = buildWeightProjectionSeries(74, 72, 3850, 10);
    expect(series.length).toBe(11);
    expect(series[0].projectedWeightKg).toBe(74);
    expect(series[10].projectedWeightKg).toBe(72);
    expect(series[10].cumulativeDeltaKg).toBe(-2);
  });
});
