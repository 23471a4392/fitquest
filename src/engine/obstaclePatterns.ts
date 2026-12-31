export interface ObstaclePattern {
  name: string;
  lanes: (-1 | 0 | 1)[];
  spacingZ: number;
  requiresJump: boolean;
}

export const OBSTACLE_PATTERNS: ObstaclePattern[] = [
  { name: 'Double Lane Pinch', lanes: [-1, 1], spacingZ: 0, requiresJump: false },
  { name: 'Slalom Zig-Zag', lanes: [-1, 0, 1], spacingZ: 25, requiresJump: false },
  { name: 'Center Roadblock Hurdle', lanes: [0], spacingZ: 0, requiresJump: true },
  { name: 'Triple Hazard Wave', lanes: [-1, 0, 1], spacingZ: 20, requiresJump: true },
];

export function getRandomPattern(): ObstaclePattern {
  return OBSTACLE_PATTERNS[Math.floor(Math.random() * OBSTACLE_PATTERNS.length)];
}

export function getPatternForLevel(levelId: number, randomValue = Math.random()): ObstaclePattern {
  // Level 1 keeps formations beginner-friendly with single or open-lane pinches
  const eligible =
    levelId <= 1
      ? OBSTACLE_PATTERNS.filter((p) => p.lanes.length <= 2)
      : levelId <= 2
      ? OBSTACLE_PATTERNS.filter((p) => !p.requiresJump || p.lanes.length <= 2)
      : OBSTACLE_PATTERNS;
  const idx = Math.min(eligible.length - 1, Math.floor(randomValue * eligible.length));
  return eligible[idx];
}
