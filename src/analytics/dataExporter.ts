import type { LeaderboardEntry, LifetimeStats, PlayerProfile } from '../types/game';

/**
 * Escapes CSV cell values and neutralizes Excel/Sheets formula injection prefixes (=, +, -, @, tab, CR).
 */
export function sanitizeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const formulaSafe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = formulaSafe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportAthleteDataAsJSON(
  player: PlayerProfile | null,
  stats: LifetimeStats,
  leaderboard: LeaderboardEntry[]
): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    fitquestVersion: '2.0.0',
    athleteProfile: player,
    careerStats: stats,
    highScores: leaderboard,
  };
  return JSON.stringify(payload, null, 2);
}

export function exportLeaderboardAsCSV(leaderboard: LeaderboardEntry[]): string {
  const header = 'Rank,Player,Score,BMIDelta,HealthyChoices,JunkChoices,DistanceMeters,Grade,Date,Level\n';
  const rows = leaderboard
    .map((e, i) =>
      [
        i + 1,
        sanitizeCsvCell(e.playerName),
        e.score,
        e.bmiImprovement,
        e.healthyChoices,
        e.junkChoices,
        e.distanceMeters,
        sanitizeCsvCell(e.rankGrade),
        sanitizeCsvCell(e.date),
        sanitizeCsvCell(e.levelName),
      ].join(',')
    )
    .join('\n');
  return header + rows;
}
