// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { computeAdvancedBiometrics } from '../src/analytics/biometricsCalculator';
import { calculateWeeklyConsistencyScore } from '../src/analytics/consistencyScore';
import { exportLeaderboardAsCSV, sanitizeCsvCell } from '../src/analytics/dataExporter';
import { computeProgressTrends } from '../src/analytics/progressTracker';
import { predictNextMonthWeight } from '../src/analytics/trendPredictor';

describe('Analytics & CSV Export Hardening', () => {
  it('guards biometricsCalculator against zero height and invalid inputs', () => {
    const bio = computeAdvancedBiometrics(0, 0, 0, 0);
    expect(Number.isFinite(bio.bmi)).toBe(true);
    expect(Number.isFinite(bio.waistToHeightRatio)).toBe(true);
    expect(bio.waistToHipRatio).toBeUndefined();
  });

  it('guards consistency score and progress trends against zero denominators', () => {
    expect(calculateWeeklyConsistencyScore(3, 0)).toBe(100);
    expect(calculateWeeklyConsistencyScore(-5, 4)).toBe(0);

    const trends = computeProgressTrends([
      { date: '2026-01-01', weightKg: 80, bmi: 26, averagePaceSecondsPerKm: 0, distanceKm: 5, score: 1000 },
      { date: '2026-01-08', weightKg: 79, bmi: 25.7, averagePaceSecondsPerKm: 320, distanceKm: 6, score: 1200 },
    ]);
    expect(trends.paceImprovementPct).toBe(0);
    expect(trends.totalDistanceKm).toBe(11);
  });

  it('predicts monthly weight trend safely for loss, gain, and maintain goals', () => {
    expect(predictNextMonthWeight(85, 75, 3850)).toBe(83);
    expect(predictNextMonthWeight(60, 68, 3850)).toBe(62);
    expect(predictNextMonthWeight(70, 70, 3850)).toBe(70);
  });

  it('exports valid multi-line CSV and neutralizes formula injection attacks', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    const csv = exportLeaderboardAsCSV([
      {
        id: '1',
        playerName: '+HYPERLINK("http://evil")',
        score: 5000,
        bmiImprovement: 1.2,
        healthyChoices: 20,
        junkChoices: 1,
        distanceMeters: 2000,
        rankGrade: 'S',
        date: '2026-12-09',
        levelName: 'Level 2',
      },
    ]);
    const lines = csv.trim().split('\n');
    expect(lines.length).toBe(2);
    expect(lines[1]).toContain('"\'+HYPERLINK');
  });
});
