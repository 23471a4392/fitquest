export interface FuelingTimeline {
  hoursBeforeRun: number;
  targetCarbsGrams: number;
  recommendedMeal: string;
  foodsToAvoid: string[];
}

export interface PostRunTimelineStep {
  windowLabel: string;
  targetCarbsGrams: number;
  targetProteinGrams: number;
  hydrationMl: number;
  recommendedAction: string;
}

export function getPreRunFuelingTimeline(
  userWeightKg = 70,
  distanceKm = 10
): FuelingTimeline[] {
  const safeWeight = Number.isFinite(userWeightKg) && userWeightKg > 0 ? userWeightKg : 70;
  const distFactor = distanceKm >= 21 ? 1.35 : distanceKm >= 10 ? 1.0 : 0.7;

  return [
    {
      hoursBeforeRun: 3.0,
      targetCarbsGrams: Math.round(safeWeight * 1.15 * distFactor),
      recommendedMeal: 'Oatmeal bowl with banana, honey, and 1 scoop protein powder',
      foodsToAvoid: ['High-fat fried foods', 'Raw cruciferous vegetables (broccoli/cabbage)', 'Heavy cheeses'],
    },
    {
      hoursBeforeRun: 1.0,
      targetCarbsGrams: Math.round(safeWeight * 0.45 * distFactor),
      recommendedMeal: '1 Cavendish Banana or 1 slice sourdough with berry jam',
      foodsToAvoid: ['Nuts & seeds (fat delays gastric emptying)', 'Spicy hot sauces'],
    },
    {
      hoursBeforeRun: 0.25,
      targetCarbsGrams: Math.round(safeWeight * 0.22 * distFactor),
      recommendedMeal: '150ml Isotonic sports drink or 1 energy chew',
      foodsToAvoid: ['Large volumes of plain cold water (causes sloshing)'],
    },
  ];
}

export function getPostRunRecoveryTimeline(
  userWeightKg = 70,
  intensity: 'easy' | 'moderate' | 'hard' = 'moderate'
): PostRunTimelineStep[] {
  const safeWeight = Number.isFinite(userWeightKg) && userWeightKg > 0 ? userWeightKg : 70;
  const mult = intensity === 'hard' ? 1.25 : intensity === 'easy' ? 0.75 : 1.0;

  return [
    {
      windowLabel: '0 - 15 mins',
      targetCarbsGrams: Math.round(safeWeight * 0.3 * mult),
      targetProteinGrams: 0,
      hydrationMl: Math.round(350 * mult),
      recommendedAction: 'Start sodium-electrolyte fluid intake and perform 5-minute easy walk cooldown.',
    },
    {
      windowLabel: '30 - 45 mins',
      targetCarbsGrams: Math.round(safeWeight * 0.9 * mult),
      targetProteinGrams: Math.round(safeWeight * 0.35),
      hydrationMl: Math.round(400 * mult),
      recommendedAction: 'Fast-digesting protein + carbs (whey/plant shake with berries or tart cherry).',
    },
    {
      windowLabel: '2 hours post-run',
      targetCarbsGrams: Math.round(safeWeight * 1.1 * mult),
      targetProteinGrams: Math.round(safeWeight * 0.4),
      hydrationMl: Math.round(450 * mult),
      recommendedAction: 'Whole-food recovery meal: lean salmon/chicken/tofu, rice or sweet potato, leafy greens.',
    },
    {
      windowLabel: 'Evening wind-down',
      targetCarbsGrams: Math.round(safeWeight * 0.4),
      targetProteinGrams: Math.round(safeWeight * 0.3),
      hydrationMl: 250,
      recommendedAction: 'Slow-release casein/Greek yogurt or magnesium-rich seeds to curb overnight catabolism.',
    },
  ];
}
