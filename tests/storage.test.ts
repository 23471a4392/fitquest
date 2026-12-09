import { beforeEach, describe, expect, it } from 'vitest';
import {
  advanceDailyChallengeProgress,
  checkAndUnlockAchievements,
  claimDailyChallengeReward,
  getLifetimeStats,
  recordRunStats,
  resetAllGameData,
} from '../src/utils/storage';

describe('FitQuest Persistence & Rewards Storage', () => {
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
});
