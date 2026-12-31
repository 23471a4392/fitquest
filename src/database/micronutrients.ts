export interface MicronutrientDetail {
  id: string;
  name: string;
  category: 'vitamin' | 'mineral' | 'antioxidant' | 'electrolyte' | 'fatty_acid';
  dailyRecommendedIntake: string;
  upperTolerableLimit: string;
  targetDailyValue: number;
  upperLimitValue: number | null;
  unit: string;
  catalogKey: string | null;
  athleticFunction: string;
  deficiencySymptoms: string[];
  toxicitySymptoms: string[];
  topFoodSources: string[];
  synergisticNutrients: string[];
  antagonisticNutrients: string[];
}

export type CoverageStatus = 'deficient' | 'low' | 'optimal' | 'excess';

export interface MicronutrientCoverageItem {
  id: string;
  name: string;
  unit: string;
  intake: number;
  target: number;
  percentOfTarget: number;
  exceedsUpperLimit: boolean;
  status: CoverageStatus;
}

export interface MicronutrientCoverageReport {
  items: MicronutrientCoverageItem[];
  overallScore: number;
  deficientIds: string[];
  excessIds: string[];
}

export const MICRONUTRIENTS_CATALOG: MicronutrientDetail[] = [
  {
    id: 'vit_c',
    name: 'Vitamin C (Ascorbic Acid)',
    category: 'vitamin',
    dailyRecommendedIntake: '90 - 200 mg for athletes',
    upperTolerableLimit: '2,000 mg/day',
    targetDailyValue: 120,
    upperLimitValue: 2000,
    unit: 'mg',
    catalogKey: 'vitaminC_mg',
    athleticFunction: 'Cofactor for prolyl and lysyl hydroxylase, essential for collagen cross-linking in tendons and ligaments subjected to repetitive running impact.',
    deficiencySymptoms: ['Delayed wound healing', 'Joint stiffness', 'Elevated post-exercise oxidative markers', 'Capillary fragility'],
    toxicitySymptoms: ['Gastrointestinal cramping', 'Osmotic diarrhea'],
    topFoodSources: ['Bell peppers', 'Citrus fruits', 'Strawberries', 'Broccoli', 'Kiwi'],
    synergisticNutrients: ['Non-heme Iron (triples absorption)', 'Vitamin E (regenerates alpha-tocopherol)', 'Flavonoids'],
    antagonisticNutrients: ['High-dose Copper in supplement form'],
  },
  {
    id: 'vit_d3',
    name: 'Vitamin D3 (Cholecalciferol)',
    category: 'vitamin',
    dailyRecommendedIntake: '2,000 - 5,000 IU for training individuals',
    upperTolerableLimit: '10,000 IU/day',
    targetDailyValue: 2000,
    upperLimitValue: 10000,
    unit: 'IU',
    catalogKey: 'vitaminD_IU',
    athleticFunction: 'Genomic regulator of Type II fast-twitch muscle fiber protein synthesis, calcium absorption, and innate immune defense against upper respiratory tract infections.',
    deficiencySymptoms: ['Stress fracture susceptibility', 'Skeletal muscle weakness', 'Depressed mood', 'Frequent viral illnesses'],
    toxicitySymptoms: ['Hypercalcemia', 'Arterial calcification if unbalanced with Vitamin K2'],
    topFoodSources: ['Wild salmon', 'Pastured egg yolks', 'Sunlight exposure', 'Fortified dairy'],
    synergisticNutrients: ['Vitamin K2 (MK-7)', 'Magnesium (required for 25-hydroxylase enzyme)', 'Calcium'],
    antagonisticNutrients: ['Excessive unbuffered Vitamin A'],
  },
  {
    id: 'vit_e',
    name: 'Vitamin E (Alpha-Tocopherol)',
    category: 'antioxidant',
    dailyRecommendedIntake: '15 mg/day',
    upperTolerableLimit: '1,000 mg/day',
    targetDailyValue: 15,
    upperLimitValue: 1000,
    unit: 'mg',
    catalogKey: 'vitaminE_mg',
    athleticFunction: 'Primary lipid-soluble peroxyl radical scavenger protecting mitochondrial and erythrocyte cell membranes during endurance oxidative stress.',
    deficiencySymptoms: ['Hemolytic anemia', 'Peripheral neuropathy', 'Impaired neuromuscular recovery'],
    toxicitySymptoms: ['Prolonged bleeding time at megadoses'],
    topFoodSources: ['Almonds', 'Sunflower seeds', 'Avocado', 'Spinach', 'Olive oil'],
    synergisticNutrients: ['Vitamin C', 'Selenium'],
    antagonisticNutrients: ['High-dose oral iron (oxidizes alpha-tocopherol)'],
  },
  {
    id: 'vit_k2',
    name: 'Vitamin K (K1 & K2 / MK-7)',
    category: 'vitamin',
    dailyRecommendedIntake: '120 mcg/day',
    upperTolerableLimit: 'No defined UL',
    targetDailyValue: 120,
    upperLimitValue: null,
    unit: 'mcg',
    catalogKey: 'vitaminK_mcg',
    athleticFunction: 'Activates osteocalcin and matrix Gla-protein to direct calcium into cortical bone density rather than vascular walls.',
    deficiencySymptoms: ['Easy bruising', 'Lower bone mineral accrual'],
    toxicitySymptoms: ['May antagonize warfarin anticoagulant therapy'],
    topFoodSources: ['Kale', 'Spinach', 'Broccoli', 'Natto', 'Hard aged cheeses'],
    synergisticNutrients: ['Vitamin D3', 'Calcium'],
    antagonisticNutrients: ['High-dose Vitamin E'],
  },
  {
    id: 'vit_b12',
    name: 'Vitamin B12 (Cobalamin)',
    category: 'vitamin',
    dailyRecommendedIntake: '2.4 - 6.0 mcg/day',
    upperTolerableLimit: 'No defined UL',
    targetDailyValue: 4,
    upperLimitValue: null,
    unit: 'mcg',
    catalogKey: 'vitaminB12_mcg',
    athleticFunction: 'Required for DNA synthesis during erythropoiesis, myelin sheath integrity, and homocysteine remethylation.',
    deficiencySymptoms: ['Megaloblastic anemia', 'Numbness or tingling', 'Severe aerobic fatigue'],
    toxicitySymptoms: ['No established toxicity from food sources'],
    topFoodSources: ['Wild salmon', 'Beef', 'Pastured eggs', 'Nutritional yeast'],
    synergisticNutrients: ['Folate', 'Vitamin B6'],
    antagonisticNutrients: ['Chronic proton-pump inhibitor use'],
  },
  {
    id: 'folate',
    name: 'Folate (Vitamin B9)',
    category: 'vitamin',
    dailyRecommendedIntake: '400 mcg DFE/day',
    upperTolerableLimit: '1,000 mcg synthetic folic acid',
    targetDailyValue: 400,
    upperLimitValue: 1000,
    unit: 'mcg',
    catalogKey: 'folate_mcg',
    athleticFunction: 'Essential cofactor for purine/pyrimidine synthesis, red blood cell maturation, and vascular endothelial nitric oxide production.',
    deficiencySymptoms: ['Macrocytic anemia', 'Weakness', 'Elevated homocysteine'],
    toxicitySymptoms: ['High synthetic folic acid may mask B12 deficiency'],
    topFoodSources: ['Spinach', 'Lentils', 'Asparagus', 'Avocado', 'Black beans'],
    synergisticNutrients: ['Vitamin B12', 'Iron'],
    antagonisticNutrients: ['Excess alcohol intake'],
  },
  {
    id: 'calcium',
    name: 'Calcium (Elemental Ca)',
    category: 'mineral',
    dailyRecommendedIntake: '1,000 - 1,300 mg/day',
    upperTolerableLimit: '2,500 mg/day',
    targetDailyValue: 1000,
    upperLimitValue: 2500,
    unit: 'mg',
    catalogKey: 'calciumMg',
    athleticFunction: 'Structural mineral of cortical bone resisting tibial stress fractures, plus intracellular trigger for actin-myosin cross-bridge contraction.',
    deficiencySymptoms: ['Stress reaction risk', 'Neuromuscular tetany', 'Bone demineralization'],
    toxicitySymptoms: ['Nephrolithiasis', 'Competitive iron/zinc blockade'],
    topFoodSources: ['Greek yogurt', 'Sardines', 'Kale', 'Bok choy', 'Fortified plant milk'],
    synergisticNutrients: ['Vitamin D3', 'Vitamin K2', 'Magnesium'],
    antagonisticNutrients: ['Oxalates in raw spinach', 'Concurrent high-dose iron'],
  },
  {
    id: 'magnesium',
    name: 'Magnesium (Elemental Mg)',
    category: 'mineral',
    dailyRecommendedIntake: '400 - 500 mg',
    upperTolerableLimit: '350 mg (from supplements, no limit from food)',
    targetDailyValue: 420,
    upperLimitValue: 1200,
    unit: 'mg',
    catalogKey: 'magnesiumMg',
    athleticFunction: 'Essential cofactor for over 300 enzymatic reactions, especially ATP-Mg complex formation, muscle relaxation through calcium antagonism, and protein translation.',
    deficiencySymptoms: ['Nocturnal calf cramps', 'Heart palpitations', 'Restless legs', 'Elevated baseline cortisol', 'Reduced anaerobic power'],
    toxicitySymptoms: ['Loose stools (especially from oxide/citrate salts)'],
    topFoodSources: ['Pumpkin seeds', 'Spinach', 'Dark chocolate (85%+)', 'Almonds', 'Black beans'],
    synergisticNutrients: ['Vitamin B6 (enhances cellular uptake)', 'Vitamin D3', 'Potassium'],
    antagonisticNutrients: ['High-dose Calcium (>1000mg single dose)', 'Phytic acid from unsoaked grains'],
  },
  {
    id: 'sodium',
    name: 'Sodium (Electrolyte Na+)',
    category: 'electrolyte',
    dailyRecommendedIntake: '1,500 - 2,300 mg baseline (+ sweat losses)',
    upperTolerableLimit: '2,300 mg sedentary (higher for heavy sweaters)',
    targetDailyValue: 2000,
    upperLimitValue: 3500,
    unit: 'mg',
    catalogKey: 'sodiumMg',
    athleticFunction: 'Primary extracellular cation maintaining plasma volume, arterial blood pressure, and SGLT1 intestinal glucose co-transport during runs.',
    deficiencySymptoms: ['Exercise-associated hyponatremia', 'Nausea', 'Headache', 'Severe cramping'],
    toxicitySymptoms: ['Fluid retention', 'Elevated systolic blood pressure'],
    topFoodSources: ['Sea salt', 'Electrolyte mixes', 'Broth', 'Pickles'],
    synergisticNutrients: ['Potassium', 'Glucose (oral rehydration)'],
    antagonisticNutrients: ['Ultra-processed refined excess without potassium'],
  },
  {
    id: 'potassium',
    name: 'Potassium (Electrolyte K+)',
    category: 'electrolyte',
    dailyRecommendedIntake: '3,500 - 4,700 mg',
    upperTolerableLimit: 'No defined UL from whole foods',
    targetDailyValue: 3800,
    upperLimitValue: null,
    unit: 'mg',
    catalogKey: 'potassiumMg',
    athleticFunction: 'Primary intracellular cation establishing the resting membrane potential across myocardial and skeletal muscle fibers, governing excitation-contraction coupling.',
    deficiencySymptoms: ['Muscle twitching and spasms', 'Generalized fatigue', 'Arrhythmias under high cardiac output', 'Decreased glycogen storage'],
    toxicitySymptoms: ['Hyperkalemia in renal impairment'],
    topFoodSources: ['Avocados', 'Bananas', 'Sweet potatoes', 'Coconut water', 'Spinach'],
    synergisticNutrients: ['Sodium (in 2:1 to 3:1 K:Na dietary ratio)', 'Magnesium', 'Water'],
    antagonisticNutrients: ['Excess refined sodium consumption'],
  },
  {
    id: 'iron',
    name: 'Iron (Heme & Non-Heme Fe)',
    category: 'mineral',
    dailyRecommendedIntake: '18 mg (men: 8-10mg, endurance women: 18-25mg)',
    upperTolerableLimit: '45 mg/day',
    targetDailyValue: 18,
    upperLimitValue: 45,
    unit: 'mg',
    catalogKey: 'ironMg',
    athleticFunction: 'Central core of hemoglobin (erythrocyte oxygen transport) and myoglobin (intramuscular oxygen storage), plus cytochromes in the electron transport chain.',
    deficiencySymptoms: ['Severe drop in VO2 max', 'Chronic lethargy', 'Cold intolerance', 'Elevated submaximal running heart rate', 'Foot-strike hemolysis'],
    toxicitySymptoms: ['Hemochromatosis', 'Elevated ferritin-induced hepatic oxidative stress'],
    topFoodSources: ['Grass-fed beef', 'Lentils', 'Spinach', 'Pumpkin seeds', 'Oysters'],
    synergisticNutrients: ['Vitamin C (reduces Fe3+ to Fe2+)', 'Copper', 'Vitamin A'],
    antagonisticNutrients: ['Tannins in coffee/black tea', 'Calcium supplements', 'Egg phosvitin'],
  },
  {
    id: 'zinc',
    name: 'Zinc (Elemental Zn)',
    category: 'mineral',
    dailyRecommendedIntake: '11 - 15 mg',
    upperTolerableLimit: '40 mg/day',
    targetDailyValue: 14,
    upperLimitValue: 40,
    unit: 'mg',
    catalogKey: 'zincMg',
    athleticFunction: 'Catalytic component of DNA polymerase, superoxide dismutase (SOD1), and carbon anhydrase. Vital for testosterone synthesis and immune T-cell maturation.',
    deficiencySymptoms: ['Impaired post-run tissue healing', 'Loss of taste acuity', 'Frequent skin breakouts', 'Suppressed anabolic hormones'],
    toxicitySymptoms: ['Copper deficiency (via metallothionein upregulation)', 'Nausea'],
    topFoodSources: ['Pumpkin seeds', 'Oysters', 'Beef sirloin', 'Lentils', 'Cashews'],
    synergisticNutrients: ['Animal proteins (cysteine & methionine aid absorption)'],
    antagonisticNutrients: ['High iron ratios (>3:1 Fe:Zn)', 'Phytates in unsprouted legumes'],
  },
  {
    id: 'omega3',
    name: 'Omega-3 Fatty Acids (EPA & DHA)',
    category: 'fatty_acid',
    dailyRecommendedIntake: '1,000 - 2,000 mg combined EPA+DHA/day',
    upperTolerableLimit: '3,000 mg supplemental EPA+DHA',
    targetDailyValue: 1500,
    upperLimitValue: 3000,
    unit: 'mg',
    catalogKey: null,
    athleticFunction: 'Resolvins and protectins modulate post-training inflammation, support endothelial vasodilation, and protect neural reaction time.',
    deficiencySymptoms: ['Persistent joint stiffness', 'Dry skin', 'Elevated triglycerides'],
    toxicitySymptoms: ['Mild platelet inhibition at very high doses'],
    topFoodSources: ['Wild salmon', 'Sardines', 'Mackerel', 'Algae oil', 'Chia & flax seeds'],
    synergisticNutrients: ['Vitamin E', 'Vitamin D3'],
    antagonisticNutrients: ['Excess dietary omega-6 linoleic acid'],
  },
];

export function getMicronutrientById(id: string): MicronutrientDetail | undefined {
  return MICRONUTRIENTS_CATALOG.find((m) => m.id === id);
}

export function getMicronutrientsByCategory(
  category: MicronutrientDetail['category']
): MicronutrientDetail[] {
  return MICRONUTRIENTS_CATALOG.filter((m) => m.category === category);
}

export function getNutrientPairingAdvice(nutrientA: string, nutrientB: string): string {
  const pair = [nutrientA.toLowerCase(), nutrientB.toLowerCase()].sort().join('+');
  if (pair === 'iron+vit_c') {
    return 'EXCELLENT SYNERGY: Vitamin C triples non-heme iron bioavailability when consumed together.';
  }
  if (pair === 'calcium+iron') {
    return 'COMPETITIVE INHIBITION: Calcium competes for DMT-1 transporters. Separate by 2 hours.';
  }
  if (pair === 'calcium+vit_d3' || pair === 'vit_d3+vit_k2') {
    return 'BONE SYNERGY: Vitamin D3 boosts calcium absorption while K2 directs deposition into bone matrix.';
  }
  if (pair === 'magnesium+vit_b6') {
    return 'RECOVERY SYNERGY: Active Vitamin B6 enhances intracellular magnesium transport and relaxation.';
  }
  if (pair === 'calcium+zinc') {
    return 'COMPETITIVE INHIBITION: High calcium loads reduce acute zinc uptake; stagger doses.';
  }
  return 'Standard nutritional compatibility with no major competitive interactions.';
}

export function computeMicronutrientCoverage(
  totals: {
    sodiumMg?: number;
    potassiumMg?: number;
    micronutrients?: Record<string, number>;
  },
  targetMultiplier = 1
): MicronutrientCoverageReport {
  const safeMult = Number.isFinite(targetMultiplier) && targetMultiplier > 0 ? targetMultiplier : 1;
  const micro = totals.micronutrients ?? {};
  const items: MicronutrientCoverageItem[] = [];
  const deficientIds: string[] = [];
  const excessIds: string[] = [];
  let scoreSum = 0;

  for (const detail of MICRONUTRIENTS_CATALOG) {
    if (!detail.catalogKey) continue;
    let rawIntake = 0;
    if (detail.catalogKey === 'sodiumMg') rawIntake = totals.sodiumMg ?? 0;
    else if (detail.catalogKey === 'potassiumMg') rawIntake = totals.potassiumMg ?? 0;
    else rawIntake = micro[detail.catalogKey] ?? 0;

    const intake = Math.round(rawIntake * 100) / 100;
    const target = Math.round(detail.targetDailyValue * safeMult * 100) / 100;
    const percentOfTarget = target > 0 ? Math.round((intake / target) * 100) : 0;
    const exceedsUpperLimit = detail.upperLimitValue !== null && intake > detail.upperLimitValue;

    let status: CoverageStatus = 'optimal';
    if (exceedsUpperLimit) {
      status = 'excess';
      excessIds.push(detail.id);
    } else if (percentOfTarget < 50) {
      status = 'deficient';
      deficientIds.push(detail.id);
    } else if (percentOfTarget < 85) {
      status = 'low';
    }

    scoreSum += exceedsUpperLimit ? 65 : Math.min(100, percentOfTarget);
    items.push({
      id: detail.id,
      name: detail.name,
      unit: detail.unit,
      intake,
      target,
      percentOfTarget,
      exceedsUpperLimit,
      status,
    });
  }

  return {
    items,
    overallScore: items.length > 0 ? Math.round(scoreSum / items.length) : 0,
    deficientIds,
    excessIds,
  };
}
