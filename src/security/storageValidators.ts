import type {
  FitnessGoal,
  GameSettings,
  LeaderboardEntry,
  LifetimeStats,
  PlayerProfile,
} from '../types/game';
import { calculateBMI, getBMICategory } from '../utils/gameLogic';
import {
  clampFiniteNumber,
  computeIntegritySignature,
  sanitizeTextInput,
  verifyIntegritySignature,
} from './sanitizer';

const VALID_GOALS: ReadonlySet<FitnessGoal> = new Set([
  'weight_loss',
  'maintain_weight',
  'fitness',
  'healthy_lifestyle',
]);

const VALID_GRADES: ReadonlySet<LeaderboardEntry['rankGrade']> = new Set(['S', 'A', 'B', 'C', 'D']);

const SEEDED_IDS: ReadonlySet<string> = new Set(['lb_1', 'lb_2', 'lb_3', 'lb_4', 'lb_5']);

export function sanitizePlayerProfile(raw: unknown): PlayerProfile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;

  const name = sanitizeTextInput(r.name, 24);
  if (!name) return null;

  const age = Math.round(clampFiniteNumber(r.age, 8, 110, 25));
  const heightCm = Math.round(clampFiniteNumber(r.heightCm, 90, 250, 170) * 10) / 10;
  const currentWeightKg = Math.round(clampFiniteNumber(r.currentWeightKg, 30, 300, 75) * 10) / 10;
  const targetWeightKg = Math.round(clampFiniteNumber(r.targetWeightKg, 30, 300, 70) * 10) / 10;
  const fitnessGoal = VALID_GOALS.has(r.fitnessGoal as FitnessGoal)
    ? (r.fitnessGoal as FitnessGoal)
    : 'healthy_lifestyle';
  const gender = sanitizeTextInput(r.gender, 24) || 'Prefer not to say';

  const initialBMI = calculateBMI(currentWeightKg, heightCm);
  const initialBMICategory = getBMICategory(initialBMI);

  return {
    name,
    age,
    gender,
    heightCm,
    currentWeightKg,
    targetWeightKg,
    fitnessGoal,
    initialBMI,
    initialBMICategory,
  };
}

export function buildSignedLeaderboardEntry(entry: LeaderboardEntry): LeaderboardEntry {
  const normalized: LeaderboardEntry = {
    id: sanitizeTextInput(entry.id, 48) || `lb_${Date.now()}`,
    playerName: sanitizeTextInput(entry.playerName, 24) || 'Runner',
    score: Math.round(clampFiniteNumber(entry.score, 0, 250000, 0)),
    bmiImprovement: Math.round(clampFiniteNumber(entry.bmiImprovement, -15, 15, 0) * 10) / 10,
    healthyChoices: Math.round(clampFiniteNumber(entry.healthyChoices, 0, 5000, 0)),
    junkChoices: Math.round(clampFiniteNumber(entry.junkChoices, 0, 5000, 0)),
    distanceMeters: Math.round(clampFiniteNumber(entry.distanceMeters, 0, 100000, 0)),
    rankGrade: VALID_GRADES.has(entry.rankGrade) ? entry.rankGrade : 'C',
    date: sanitizeTextInput(entry.date, 20) || new Date().toISOString().slice(0, 10),
    levelName: sanitizeTextInput(entry.levelName, 48) || 'Custom Run',
  };

  const signature = computeIntegritySignature({
    id: normalized.id,
    playerName: normalized.playerName,
    score: normalized.score,
    distanceMeters: normalized.distanceMeters,
    rankGrade: normalized.rankGrade,
  });

  return { ...normalized, signature };
}

export function validateLeaderboardList(raw: unknown, fallback: LeaderboardEntry[]): LeaderboardEntry[] {
  if (!Array.isArray(raw)) return fallback;

  const validated: LeaderboardEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const id = sanitizeTextInput(r.id, 48);
    const playerName = sanitizeTextInput(r.playerName, 24);
    if (!id || !playerName) continue;

    const cleanEntry: LeaderboardEntry = {
      id,
      playerName,
      score: Math.round(clampFiniteNumber(r.score, 0, 250000, 0)),
      bmiImprovement: Math.round(clampFiniteNumber(r.bmiImprovement, -15, 15, 0) * 10) / 10,
      healthyChoices: Math.round(clampFiniteNumber(r.healthyChoices, 0, 5000, 0)),
      junkChoices: Math.round(clampFiniteNumber(r.junkChoices, 0, 5000, 0)),
      distanceMeters: Math.round(clampFiniteNumber(r.distanceMeters, 0, 100000, 0)),
      rankGrade: VALID_GRADES.has(r.rankGrade as LeaderboardEntry['rankGrade'])
        ? (r.rankGrade as LeaderboardEntry['rankGrade'])
        : 'C',
      date: sanitizeTextInput(r.date, 20) || '2026-09-01',
      levelName: sanitizeTextInput(r.levelName, 48) || 'Level 1',
      signature: typeof r.signature === 'string' ? r.signature : undefined,
    };

    if (!SEEDED_IDS.has(cleanEntry.id) && cleanEntry.signature) {
      const ok = verifyIntegritySignature(
        {
          id: cleanEntry.id,
          playerName: cleanEntry.playerName,
          score: cleanEntry.score,
          distanceMeters: cleanEntry.distanceMeters,
          rankGrade: cleanEntry.rankGrade,
        },
        cleanEntry.signature
      );
      if (!ok) continue;
    }

    validated.push(cleanEntry);
  }

  return validated.length > 0 ? validated : fallback;
}

export function sanitizeGameSettings(raw: unknown, fallback: GameSettings): GameSettings {
  if (!raw || typeof raw !== 'object') return fallback;
  const r = raw as Record<string, unknown>;
  const difficulty =
    r.difficulty === 'casual' || r.difficulty === 'normal' || r.difficulty === 'pro'
      ? r.difficulty
      : fallback.difficulty;
  const theme = r.theme === 'light' || r.theme === 'dark' ? r.theme : fallback.theme;

  return {
    soundEnabled: typeof r.soundEnabled === 'boolean' ? r.soundEnabled : fallback.soundEnabled,
    musicEnabled: typeof r.musicEnabled === 'boolean' ? r.musicEnabled : fallback.musicEnabled,
    soundVolume: Math.round(clampFiniteNumber(r.soundVolume, 0, 1, fallback.soundVolume) * 100) / 100,
    difficulty,
    animationsEnabled:
      typeof r.animationsEnabled === 'boolean' ? r.animationsEnabled : fallback.animationsEnabled,
    theme,
  };
}

export function sanitizeLifetimeStats(raw: unknown, fallback: LifetimeStats): LifetimeStats {
  if (!raw || typeof raw !== 'object') return fallback;
  const r = raw as Record<string, unknown>;

  return {
    totalRuns: Math.round(clampFiniteNumber(r.totalRuns, 0, 1000000, fallback.totalRuns)),
    totalDistanceMeters: Math.round(
      clampFiniteNumber(r.totalDistanceMeters, 0, 100000000, fallback.totalDistanceMeters)
    ),
    highestScore: Math.round(clampFiniteNumber(r.highestScore, 0, 500000, fallback.highestScore)),
    totalScoreAccumulated: Math.round(
      clampFiniteNumber(r.totalScoreAccumulated, 0, 500000000, fallback.totalScoreAccumulated ?? 0)
    ),
    bonusXpClaimed: Math.round(
      clampFiniteNumber(r.bonusXpClaimed, 0, 10000000, fallback.bonusXpClaimed ?? 0)
    ),
    totalHealthyFoods: Math.round(
      clampFiniteNumber(r.totalHealthyFoods, 0, 1000000, fallback.totalHealthyFoods)
    ),
    totalJunkFoods: Math.round(clampFiniteNumber(r.totalJunkFoods, 0, 1000000, fallback.totalJunkFoods)),
    totalObstaclesHit: Math.round(
      clampFiniteNumber(r.totalObstaclesHit, 0, 1000000, fallback.totalObstaclesHit)
    ),
    totalPowerUps: Math.round(clampFiniteNumber(r.totalPowerUps, 0, 1000000, fallback.totalPowerUps)),
    goalsCompleted: Math.round(clampFiniteNumber(r.goalsCompleted, 0, 1000000, fallback.goalsCompleted)),
    bestBMIImprovement:
      Math.round(clampFiniteNumber(r.bestBMIImprovement, 0, 25, fallback.bestBMIImprovement) * 10) / 10,
  };
}
