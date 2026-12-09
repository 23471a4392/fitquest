// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { installMockLocalStorage } from './mockStorage';
import {
  addLeaderboardEntry,
  advanceDailyChallengeProgress,
  checkAndUnlockAchievements,
  claimDailyChallengeReward,
  getLeaderboard,
  getLifetimeStats,
  getSavedPlayer,
  recordRunStats,
  resetAllGameData,
  savePlayer,
} from '../src/utils/storage';

describe('FitQuest Persistence & Rewards Storage', () => {
  beforeAll(() => {
    installMockLocalStorage();
  });

  beforeEach(() => {
    resetAllGameData();
  });

  it('accumulates totalScoreAccumulated accurately for average score calculation', () => {
    recordRunStats({
      distanceMeters: 1000,
      score: 2000,
      healthyFoods: 10,
      junkFoods: 1,
      obstaclesHit: 0,
      powerUps: 2,
      goalCompleted: true,
      bmiDelta: 0.4,
    });
    const afterSecond = recordRunStats({
      distanceMeters: 2000,
      score: 4000,
      healthyFoods: 18,
      junkFoods: 0,
      obstaclesHit: 1,
      powerUps: 3,
      goalCompleted: true,
      bmiDelta: 0.8,
    });

    expect(afterSecond.totalRuns).toBe(2);
    expect(afterSecond.highestScore).toBe(4000);
    expect(afterSecond.totalScoreAccumulated).toBe(6000);
    expect(afterSecond.bestBMIImprovement).toBe(0.8);
  });

  it('credits daily challenge bonus XP once and blocks double claiming', () => {
    const progressed = advanceDailyChallengeProgress({ healthyFoods: 15 });
    const healthyChallenge = progressed.find((c) => c.id === 'daily_healthy_10');
    expect(healthyChallenge?.completed).toBe(true);

    const firstClaim = claimDailyChallengeReward('daily_healthy_10');
    expect(firstClaim.awardedPoints).toBe(healthyChallenge?.bonusPoints);
    expect(firstClaim.stats.bonusXpClaimed).toBe(healthyChallenge?.bonusPoints);

    const secondClaim = claimDailyChallengeReward('daily_healthy_10');
    expect(secondClaim.awardedPoints).toBe(0);
    expect(getLifetimeStats().bonusXpClaimed).toBe(healthyChallenge?.bonusPoints);
  });

  it('unlocks shield_master when shield blocks accumulate', () => {
    const result = checkAndUnlockAchievements({
      runFinished: true,
      shieldBlocks: 5,
      waterCount: 3,
    });
    const shieldAch = result.updated.find((a) => a.id === 'shield_master');
    expect(shieldAch?.unlocked).toBe(true);
  });

  it('sanitizes saved profiles and clamps extreme numeric fields', () => {
    savePlayer({
      name: '<b>Alex</b>Runner',
      age: 300,
      gender: 'Prefer not to say',
      heightCm: 175,
      currentWeightKg: 70,
      targetWeightKg: 65,
      fitnessGoal: 'weight_loss',
      initialBMI: NaN,
      initialBMICategory: 'Normal',
    });

    const loaded = getSavedPlayer();
    expect(loaded).not.toBeNull();
    expect(loaded?.name).toBe('AlexRunner');
    expect(loaded?.age).toBe(110);
    expect(loaded?.initialBMI).toBe(22.9);
  });

  it('signs leaderboard entries and rejects tampered signed records', () => {
    addLeaderboardEntry({
      id: 'lb_custom_99',
      playerName: '<script>x</script>Jordan',
      score: 5400,
      bmiImprovement: 1.1,
      healthyChoices: 22,
      junkChoices: 2,
      distanceMeters: 2000,
      rankGrade: 'A',
      date: '2026-12-09',
      levelName: 'Level 2',
    });

    const board = getLeaderboard();
    const added = board.find((e) => e.id === 'lb_custom_99');
    expect(added).toBeDefined();
    expect(added?.playerName).toBe('xJordan');
    expect(added?.signature).toMatch(/^[0-9a-f]{16}$/);

    // Tamper score in localStorage without updating signature
    const raw = JSON.parse(localStorage.getItem('fitquest_leaderboard') || '[]');
    const tampered = raw.map((e: Record<string, unknown>) =>
      e.id === 'lb_custom_99' ? { ...e, score: 999999 } : e
    );
    localStorage.setItem('fitquest_leaderboard', JSON.stringify(tampered));

    const reloaded = getLeaderboard();
    expect(reloaded.find((e) => e.id === 'lb_custom_99')).toBeUndefined();
  });
});
