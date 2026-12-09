import type { BMICategory, FitnessGoal, GameSummary, LevelConfig, PlayerProfile } from '../types/game';
import { clampFiniteNumber } from '../security/sanitizer';

/**
 * Calculates Body Mass Index (BMI)
 * BMI = weightKg / (heightMeters ^ 2)
 */
export function calculateBMI(weightKg: number, heightCm: number): number {
  if (!Number.isFinite(heightCm) || heightCm <= 0 || !Number.isFinite(weightKg) || weightKg <= 0) {
    return 0;
  }
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 10) / 10;
}

/**
 * Determines BMI Category according to standard international guidelines
 */
export function getBMICategory(bmi: number): BMICategory {
  if (bmi <= 0) return 'Normal';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25.0) return 'Normal';
  if (bmi < 30.0) return 'Overweight';
  return 'Obesity';
}

/**
 * Get visual badge colors and description for BMI category
 */
export function getBMICategoryMeta(category: BMICategory): { label: string; color: string; badgeBg: string; textClass: string } {
  switch (category) {
    case 'Underweight':
      return {
        label: 'Underweight (<18.5)',
        color: '#f59e0b',
        badgeBg: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
        textClass: 'text-amber-400',
      };
    case 'Normal':
      return {
        label: 'Healthy Normal (18.5 - 24.9)',
        color: '#84cc16',
        badgeBg: 'bg-lime-500/15 border-lime-500/30 text-lime-400',
        textClass: 'text-lime-400',
      };
    case 'Overweight':
      return {
        label: 'Overweight (25.0 - 29.9)',
        color: '#f97316',
        badgeBg: 'bg-orange-500/15 border-orange-500/30 text-orange-400',
        textClass: 'text-orange-400',
      };
    case 'Obesity':
      return {
        label: 'Obesity Class (30+)',
        color: '#ef4444',
        badgeBg: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
        textClass: 'text-rose-400',
      };
  }
}

/**
 * Computes realistic micro-simulation weight adjustments based on food type and fitness goal
 */
export function simulateWeightChange(
  currentWeight: number,
  targetWeight: number,
  goal: FitnessGoal,
  isHealthy: boolean,
  baseDelta: number
): number {
  const safeCurrent = clampFiniteNumber(currentWeight, 30, 300, 70);
  const safeTarget = clampFiniteNumber(targetWeight, 30, 300, 70);
  const safeDelta = clampFiniteNumber(baseDelta, -1.0, 1.0, isHealthy ? -0.08 : 0.1);

  if (isHealthy) {
    // Healthy foods help guide the body toward target equilibrium
    if (safeCurrent > safeTarget + 0.02) {
      const drop = Math.max(0.04, Math.abs(safeDelta));
      return Math.max(safeTarget, Math.round((safeCurrent - drop) * 100) / 100);
    }
    if (goal === 'fitness' || safeCurrent < safeTarget - 0.02) {
      const gain = Math.max(0.04, Math.abs(safeDelta) * 0.6);
      return Math.min(safeTarget + (goal === 'fitness' ? 1 : 0), Math.round((safeCurrent + gain) * 100) / 100);
    }
    // At equilibrium for maintain_weight / healthy_lifestyle
    return Math.round(safeCurrent * 100) / 100;
  }

  // Junk food creates metabolic load: +0.06 to +0.20 kg
  const junkIncrease = Math.max(0.06, Math.abs(safeDelta));
  return Math.min(300, Math.round((safeCurrent + junkIncrease) * 100) / 100);
}

/**
 * Evaluates performance rank (S, A, B, C, D)
 */
export function calculateRank(
  score: number,
  healthyCount: number,
  junkCount: number,
  goalCompleted: boolean,
  obstaclesHit: number,
  bmiMovedTowardsGoal: boolean
): { rank: 'S' | 'A' | 'B' | 'C' | 'D'; title: string } {
  const totalFood = healthyCount + junkCount;
  const healthyRatio = totalFood > 0 ? healthyCount / totalFood : 1;

  if (goalCompleted && healthyRatio >= 0.88 && obstaclesHit <= 2 && (score >= 3800 || bmiMovedTowardsGoal)) {
    return { rank: 'S', title: 'S Rank – Fitness Grandmaster' };
  }
  if (goalCompleted && healthyRatio >= 0.72 && obstaclesHit <= 5) {
    return { rank: 'A', title: 'A Rank – High Performing Athlete' };
  }
  if (healthyRatio >= 0.55 && score >= 1500) {
    return { rank: 'B', title: 'B Rank – Dedicated Runner' };
  }
  if (healthyRatio >= 0.40 || score >= 800) {
    return { rank: 'C', title: 'C Rank – Needs Improvement' };
  }
  return { rank: 'D', title: 'D Rank – Try Again & Refocus' };
}

/**
 * Calculates full game summary with dynamic scoring breakdown
 */
export function generateGameSummary(
  player: PlayerProfile,
  level: LevelConfig,
  finalWeight: number,
  _finalHealth: number,
  distanceCovered: number,
  healthyFoods: number,
  junkFoods: number,
  obstaclesHit: number,
  powerUps: number,
  timeElapsedSeconds: number,
  goalReached: boolean
): GameSummary {
  const safeFinalWeight = clampFiniteNumber(finalWeight, 30, 300, player.currentWeightKg);
  const safeDistance = clampFiniteNumber(distanceCovered, 0, 100000, 0);
  const safeHealthy = Math.max(0, Math.round(clampFiniteNumber(healthyFoods, 0, 10000, 0)));
  const safeJunk = Math.max(0, Math.round(clampFiniteNumber(junkFoods, 0, 10000, 0)));
  const safeObstacles = Math.max(0, Math.round(clampFiniteNumber(obstaclesHit, 0, 10000, 0)));
  const safePowerUps = Math.max(0, Math.round(clampFiniteNumber(powerUps, 0, 10000, 0)));
  const safeTime = Math.max(1, Math.round(clampFiniteNumber(timeElapsedSeconds, 1, 86400, 1)));

  const initialBMI = player.initialBMI;
  const finalBMI = calculateBMI(safeFinalWeight, player.heightCm);
  const bmiCategory = getBMICategory(finalBMI);
  const weightChange = Math.round((safeFinalWeight - player.currentWeightKg) * 100) / 100;

  // Base Score
  const baseScore = 1000;
  const healthyBonus = safeHealthy * 50;
  const junkPenalty = safeJunk * 75;
  const obstaclePenalty = safeObstacles * 50;
  const powerUpBonus = safePowerUps * 100;
  const distanceBonus = Math.floor(safeDistance / 100) * 10;

  // Healthy Choice Bonus (if healthy choices constitute 70%+ of eaten foods and at least 4 foods eaten)
  const totalFood = safeHealthy + safeJunk;
  const healthyChoiceBonus = totalFood >= 4 && safeHealthy / totalFood >= 0.7 ? 500 : 0;

  // Goal completion
  const goalCompletionBonus = goalReached ? 1000 : 0;

  // BMI Improvement Bonus
  const initialDistToTarget = Math.abs(player.currentWeightKg - player.targetWeightKg);
  const finalDistToTarget = Math.abs(safeFinalWeight - player.targetWeightKg);
  let bmiImprovementBonus = 0;
  const bmiMovedTowardsGoal = finalDistToTarget < initialDistToTarget;
  const isMaintainSuccess =
    player.fitnessGoal === 'maintain_weight' && Math.abs(weightChange) <= 0.3;

  if (bmiMovedTowardsGoal || isMaintainSuccess) {
    bmiImprovementBonus = 500;
  } else if (Math.abs(finalDistToTarget - initialDistToTarget) < 0.15) {
    bmiImprovementBonus = 250;
  } else {
    bmiImprovementBonus = 0;
  }

  const rawFinalScore =
    baseScore +
    healthyBonus -
    junkPenalty -
    obstaclePenalty +
    powerUpBonus +
    distanceBonus +
    healthyChoiceBonus +
    goalCompletionBonus +
    bmiImprovementBonus;

  const finalScore = Math.max(0, Math.round(rawFinalScore));
  const { rank, title: rankTitle } = calculateRank(
    finalScore,
    safeHealthy,
    safeJunk,
    goalReached,
    safeObstacles,
    bmiMovedTowardsGoal || isMaintainSuccess
  );

  return {
    player,
    level,
    initialWeight: player.currentWeightKg,
    finalWeight: safeFinalWeight,
    weightChange,
    initialBMI,
    finalBMI,
    bmiCategory,
    finalScore,
    rank,
    rankTitle,
    distanceCoveredMeters: Math.round(safeDistance),
    healthyFoodsCollected: safeHealthy,
    junkFoodsCollected: safeJunk,
    obstaclesHit: safeObstacles,
    powerUpsCollected: safePowerUps,
    timeElapsedSeconds: safeTime,
    scoreBreakdown: {
      baseScore,
      healthyBonus,
      junkPenalty,
      obstaclePenalty,
      powerUpBonus,
      distanceBonus,
      healthyChoiceBonus,
      goalCompletionBonus,
      bmiImprovementBonus,
    },
  };
}

export function calculateStreakBonus(maxCombo: number): number {
  const safeCombo = clampFiniteNumber(maxCombo, 0, 500, 0);
  if (safeCombo < 3) return 0;
  return Math.round(safeCombo * 15);
}

export function calculateHydrationEfficiency(waterBoosts: number, durationSeconds: number): number {
  const safeWaters = clampFiniteNumber(waterBoosts, 0, 200, 0);
  const safeSecs = clampFiniteNumber(durationSeconds, 10, 36000, 60);
  const ratePerMin = safeWaters / (safeSecs / 60);
  return Math.min(100, Math.round(50 + ratePerMin * 35));
}

export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatWeight(kg: number): string {
  return `${kg.toFixed(2)} kg`;
}

export function formatScore(num: number): string {
  return new Intl.NumberFormat().format(num);
}
