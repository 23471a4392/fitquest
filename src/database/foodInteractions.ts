export interface FoodInteractionRule {
  id: string;
  combinationName: string;
  primaryFood: string;
  companionFood: string;
  primaryKeywords: string[];
  companionKeywords: string[];
  effectType: 'synergistic' | 'inhibitory' | 'protective';
  impactScore: number;
  metabolicMechanism: string;
  athleticRecommendation: string;
}

export interface MealInteractionReport {
  itemsAnalyzed: string[];
  synergies: FoodInteractionRule[];
  inhibitions: FoodInteractionRule[];
  protections: FoodInteractionRule[];
  netInteractionScore: number;
  headline: string;
}

export const FOOD_INTERACTIONS: FoodInteractionRule[] = [
  {
    id: 'int_1',
    combinationName: 'Oatmeal + Blueberries + Chia Seeds',
    primaryFood: 'Rolled Oats',
    companionFood: 'Wild Blueberries & Chia Seeds',
    primaryKeywords: ['oat', 'oatmeal'],
    companionKeywords: ['blueberr', 'chia', 'berr'],
    effectType: 'synergistic',
    impactScore: 18,
    metabolicMechanism: 'Soluble beta-glucans combine with hydrophilic chia mucilage to slow gastric emptying, while anthocyanins reduce postprandial glycemic excursions.',
    athleticRecommendation: 'Prime pre-long-run breakfast consumed 90 to 120 minutes prior to departure.',
  },
  {
    id: 'int_2',
    combinationName: 'Spinach + Lemon Juice',
    primaryFood: 'Spinach',
    companionFood: 'Lemon / Citrus',
    primaryKeywords: ['spinach', 'kale', 'lentil', 'chard'],
    companionKeywords: ['lemon', 'citrus', 'orange', 'lime', 'bell pepper', 'kiwi'],
    effectType: 'synergistic',
    impactScore: 22,
    metabolicMechanism: 'Citric and ascorbic acids reduce ferric iron (Fe3+) into the absorbable ferrous (Fe2+) state, preventing iron-deficiency anemia in high-mileage runners.',
    athleticRecommendation: 'Dress raw or lightly steamed greens with fresh lemon juice.',
  },
  {
    id: 'int_3',
    combinationName: 'Turmeric + Black Pepper + Olive Oil',
    primaryFood: 'Turmeric',
    companionFood: 'Black Pepper & Healthy Fats',
    primaryKeywords: ['turmeric', 'curcumin'],
    companionKeywords: ['pepper', 'olive oil', 'avocado', 'fat'],
    effectType: 'synergistic',
    impactScore: 20,
    metabolicMechanism: 'Piperine in black pepper inhibits hepatic and intestinal glucuronidation of curcumin, elevating systemic bioavailability by up to 2000%.',
    athleticRecommendation: 'Consume in post-workout anti-inflammatory recovery bowls.',
  },
  {
    id: 'int_4',
    combinationName: 'Coffee + High-Calcium Dairy with Iron Meal',
    primaryFood: 'Steak / Lentil Iron Bowl',
    companionFood: 'Coffee / Dairy Latte',
    primaryKeywords: ['steak', 'beef', 'lentil', 'spinach', 'iron'],
    companionKeywords: ['coffee', 'espresso', 'tea', 'milk', 'latte', 'cheese'],
    effectType: 'inhibitory',
    impactScore: -16,
    metabolicMechanism: 'Chlorogenic acid polyphenols and casein-bound calcium bind iron ions in the gut lumen, reducing iron absorption by up to 60%.',
    athleticRecommendation: 'Delay espresso or milky coffee by 60-90 minutes following iron-rich meals.',
  },
  {
    id: 'int_5',
    combinationName: 'Grilled Meats + Rosemary & Garlic Marinade',
    primaryFood: 'Grilled Chicken / Beef',
    companionFood: 'Rosemary / Garlic Extract',
    primaryKeywords: ['grilled chicken', 'grilled beef', 'steak', 'burger'],
    companionKeywords: ['rosemary', 'garlic', 'thyme'],
    effectType: 'protective',
    impactScore: 14,
    metabolicMechanism: 'Rosmarinic acid and organosulfur compounds block the formation of heterocyclic amines (HCAs) and polycyclic aromatic hydrocarbons during high-heat grilling.',
    athleticRecommendation: 'Always marinate athletic grilling meats with rosemary, thyme, and garlic.',
  },
  {
    id: 'int_6',
    combinationName: 'Carotenoid Greens + Extra-Virgin Olive Oil / Avocado',
    primaryFood: 'Kale / Carrot / Sweet Potato',
    companionFood: 'Olive Oil / Avocado',
    primaryKeywords: ['carrot', 'sweet potato', 'kale', 'spinach', 'tomato'],
    companionKeywords: ['olive oil', 'avocado', 'salmon', 'walnut', 'almond'],
    effectType: 'synergistic',
    impactScore: 16,
    metabolicMechanism: 'Dietary monounsaturated fats stimulate micelle formation in the small intestine, dramatically boosting absorption of fat-soluble Vitamins A, D, E, and K plus beta-carotene.',
    athleticRecommendation: 'Pair roasted sweet potato or tomato salad with olive oil or sliced avocado.',
  },
  {
    id: 'int_7',
    combinationName: 'Beetroot Nitrates + High-Intensity Anaerobic Session',
    primaryFood: 'Beetroot Juice',
    companionFood: 'Banana / Fast Carbs Pre-Tempo',
    primaryKeywords: ['beet', 'beetroot', 'arugula'],
    companionKeywords: ['banana', 'honey', 'gel', 'dates'],
    effectType: 'synergistic',
    impactScore: 15,
    metabolicMechanism: 'Dietary nitrates convert via oral bacteria into nitric oxide, improving mitochondrial efficiency and vasodilation while simple carbs top up liver glycogen.',
    athleticRecommendation: 'Sip beetroot juice 90-120 minutes pre-race; avoid antibacterial mouthwash beforehand.',
  },
  {
    id: 'int_8',
    combinationName: 'Tart Cherry + Fast-Digesting Recovery Protein',
    primaryFood: 'Tart Cherry',
    companionFood: 'Whey Isolate / Greek Yogurt',
    primaryKeywords: ['cherry', 'tart cherry'],
    companionKeywords: ['whey', 'yogurt', 'protein', 'chicken'],
    effectType: 'protective',
    impactScore: 17,
    metabolicMechanism: 'Anthocyanins dampen IL-6 and CRP-mediated delayed-onset muscle soreness (DOMS) while leucine-rich protein initiates mTOR muscle protein synthesis.',
    athleticRecommendation: 'Blend tart cherry juice with protein within 45 minutes post-long-run.',
  },
  {
    id: 'int_9',
    combinationName: 'Calcium Dairy + High-Zinc Protein Source',
    primaryFood: 'Beef / Oysters / Pumpkin Seeds',
    companionFood: 'Milk / Calcium Supplement',
    primaryKeywords: ['oyster', 'pumpkin seed', 'beef', 'zinc'],
    companionKeywords: ['milk', 'cheese', 'yogurt', 'calcium'],
    effectType: 'inhibitory',
    impactScore: -10,
    metabolicMechanism: 'Excess calcium competes with divalent zinc ions across enterocyte transport channels, lowering acute fractional zinc absorption.',
    athleticRecommendation: 'Separate heavy dairy servings or calcium tablets from targeted zinc recovery doses.',
  },
  {
    id: 'int_10',
    combinationName: 'Magnesium-Rich Seeds + Vitamin B6 Source',
    primaryFood: 'Pumpkin Seeds / Almonds / Spinach',
    companionFood: 'Banana / Salmon / Chickpeas',
    primaryKeywords: ['pumpkin seed', 'almond', 'spinach', 'dark chocolate', 'magnesium'],
    companionKeywords: ['banana', 'salmon', 'chickpea', 'pistachio'],
    effectType: 'synergistic',
    impactScore: 14,
    metabolicMechanism: 'Pyridoxal-5-phosphate (active Vitamin B6) facilitates intracellular transport of magnesium ions, supporting neuromuscular relaxation and ATP synthesis.',
    athleticRecommendation: 'Combine as an evening post-training snack to reduce nocturnal calf cramping.',
  },
];

function ruleMatchesPair(rule: FoodInteractionRule, foodA: string, foodB: string): boolean {
  const a = foodA.toLowerCase();
  const b = foodB.toLowerCase();
  const primaryMatchesA =
    rule.primaryFood.toLowerCase().includes(a) || rule.primaryKeywords.some((kw) => a.includes(kw));
  const companionMatchesB =
    rule.companionFood.toLowerCase().includes(b) || rule.companionKeywords.some((kw) => b.includes(kw));
  const primaryMatchesB =
    rule.primaryFood.toLowerCase().includes(b) || rule.primaryKeywords.some((kw) => b.includes(kw));
  const companionMatchesA =
    rule.companionFood.toLowerCase().includes(a) || rule.companionKeywords.some((kw) => a.includes(kw));

  return (primaryMatchesA && companionMatchesB) || (primaryMatchesB && companionMatchesA);
}

export function checkAllFoodCombinations(foodA: string, foodB: string): FoodInteractionRule[] {
  if (!foodA.trim() || !foodB.trim()) return [];
  return FOOD_INTERACTIONS.filter((rule) => ruleMatchesPair(rule, foodA, foodB));
}

export function checkFoodCombination(foodA: string, foodB: string): FoodInteractionRule | undefined {
  return checkAllFoodCombinations(foodA, foodB)[0];
}

export function analyzeMealInteractions(foodNames: string[]): MealInteractionReport {
  const cleaned = foodNames.map((n) => n.trim()).filter(Boolean);
  const matchedIds = new Set<string>();
  const synergies: FoodInteractionRule[] = [];
  const inhibitions: FoodInteractionRule[] = [];
  const protections: FoodInteractionRule[] = [];

  for (let i = 0; i < cleaned.length; i++) {
    for (let j = i + 1; j < cleaned.length; j++) {
      const hits = checkAllFoodCombinations(cleaned[i], cleaned[j]);
      for (const hit of hits) {
        if (matchedIds.has(hit.id)) continue;
        matchedIds.add(hit.id);
        if (hit.effectType === 'synergistic') synergies.push(hit);
        else if (hit.effectType === 'inhibitory') inhibitions.push(hit);
        else protections.push(hit);
      }
    }
  }

  const rawScore =
    synergies.reduce((sum, r) => sum + r.impactScore, 0) +
    protections.reduce((sum, r) => sum + r.impactScore, 0) +
    inhibitions.reduce((sum, r) => sum + r.impactScore, 0);
  const netInteractionScore = Math.max(-100, Math.min(100, rawScore));

  let headline = 'Neutral pairing with no known metabolic interactions.';
  if (inhibitions.length > 0 && synergies.length === 0) {
    headline = `Caution: ${inhibitions.length} nutrient inhibition risk(s) detected.`;
  } else if (synergies.length + protections.length > inhibitions.length) {
    headline = `Strong combo: ${synergies.length} synergy and ${protections.length} protective pairing(s) detected.`;
  } else if (matchedIds.size > 0) {
    headline = 'Mixed meal interactions: balance absorption timing for optimal uptake.';
  }

  return {
    itemsAnalyzed: cleaned,
    synergies,
    inhibitions,
    protections,
    netInteractionScore,
    headline,
  };
}
