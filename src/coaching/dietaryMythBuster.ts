export interface NutritionMyth {
  id: string;
  topic?: 'carbs' | 'hydration' | 'fats' | 'protein' | 'recovery' | 'fasting';
  myth: string;
  truth: string;
  scientificEvidence: string;
}

export const DIETARY_MYTHS: NutritionMyth[] = [
  {
    id: 'myth_1',
    topic: 'carbs',
    myth: 'Eating carbohydrates after 6:00 PM automatically stores as body fat.',
    truth: 'Total daily energy balance (calories in vs. calories out) and macronutrient quality determine body composition, not clock time.',
    scientificEvidence: 'Glycogen synthase activity remains elevated in endurance athletes in the evening, and nocturnal glycogen storage supports morning workout quality.',
  },
  {
    id: 'myth_2',
    topic: 'hydration',
    myth: 'Drinking only plain pure water is sufficient for multi-hour marathon runs.',
    truth: 'Excessive plain water during long sweaty runs dilutes plasma sodium, risking life-threatening exercise-associated hyponatremia (EAH).',
    scientificEvidence: 'Athletes sweating >1L/hr require 500-900mg sodium per liter to maintain plasma osmolality and prevent cellular swelling.',
  },
  {
    id: 'myth_3',
    topic: 'fats',
    myth: 'Dietary fat makes runners slow and should be eliminated completely.',
    truth: 'Essential fatty acids (Omega-3s and monounsaturated fats) are vital for steroid hormone synthesis, joint lubrication, and cellular membrane integrity.',
    scientificEvidence: 'Low-fat diets (<15% total calories) reduce circulating testosterone and lipophilic vitamin absorption in training runners.',
  },
  {
    id: 'myth_4',
    topic: 'protein',
    myth: 'Your body can only absorb 25-30g of protein per meal and wastes the rest.',
    truth: 'Absorption is nearly unlimited; higher doses slow gastric emptying and sustain elevated muscle protein synthesis over longer windows.',
    scientificEvidence: 'Recent isotope-tracer trials show 40g-100g post-exercise protein doses continue driving anabolic signaling without wasting amino acids.',
  },
  {
    id: 'myth_5',
    topic: 'fasting',
    myth: 'Fasted high-intensity interval runs burn more total fat than fueled sessions.',
    truth: 'Low glycogen caps top-end power output and increases cortisol and muscle protein breakdown, reducing long-term aerobic gains.',
    scientificEvidence: 'Acute lipid oxidation is higher fasted, but 24-hour energy deficit and higher fueled workout output govern net fat loss.',
  },
  {
    id: 'myth_6',
    topic: 'recovery',
    myth: 'Stretching alone prevents delayed-onset muscle soreness (DOMS) after hard races.',
    truth: 'Sleep duration, adequate protein/carbs, progressive load management, and anti-inflammatory nutrition drive recovery far more effectively.',
    scientificEvidence: 'Meta-analyses find static stretching alone yields negligible reductions in 24-72h post-exercise soreness compared with active recovery and fueling.',
  },
];

export function getAllDietaryMyths(): NutritionMyth[] {
  return DIETARY_MYTHS;
}

export function searchDietaryMyths(query: string): NutritionMyth[] {
  const q = query.toLowerCase().trim();
  if (!q) return DIETARY_MYTHS;
  return DIETARY_MYTHS.filter(
    (m) =>
      m.myth.toLowerCase().includes(q) ||
      m.truth.toLowerCase().includes(q) ||
      (m.topic ?? '').includes(q)
  );
}

export function getMythsByTopic(topic: NonNullable<NutritionMyth['topic']>): NutritionMyth[] {
  return DIETARY_MYTHS.filter((m) => m.topic === topic);
}
