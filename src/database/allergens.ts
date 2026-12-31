export interface AllergenProfile {
  id: string;
  name: string;
  commonSources: string[];
  keywords: string[];
  safeAthleticSubstitutes: string[];
  crossContaminationRisks: string[];
  digestiveImpact: string;
  severity: 'high' | 'moderate';
}

export interface AllergenAuditReport {
  checkedItems: number;
  flaggedItems: Array<{ itemName: string; allergens: string[] }>;
  uniqueAllergens: string[];
  isFullySafe: boolean;
}

export const ALLERGEN_CATALOG: AllergenProfile[] = [
  {
    id: 'gluten',
    name: 'Gluten (Celiac / Non-Celiac Gluten Sensitivity)',
    commonSources: ['Wheat', 'Barley', 'Rye', 'Standard Pasta', 'Pastries'],
    keywords: ['wheat', 'barley', 'rye', 'semolina', 'spelt', 'farro', 'couscous', 'pasta', 'bread', 'pastry', 'bagel', 'pretzel', 'noodle', 'flour', 'croissant', 'muffin', 'burger', 'pizza'],
    safeAthleticSubstitutes: ['Rolled Oats (Certified GF)', 'Quinoa', 'Brown & White Rice', 'Sweet Potatoes'],
    crossContaminationRisks: ['Shared processing mills', 'Commercial bakery ovens'],
    digestiveImpact: 'Triggers villous atrophy and mucosal inflammation, leading to malabsorption of iron, calcium, and carbohydrates.',
    severity: 'high',
  },
  {
    id: 'lactose',
    name: 'Lactose / Dairy (Lactase Deficiency or Milk Protein Allergy)',
    commonSources: ['Cow milk', 'Ice cream', 'Soft unaged cheeses', 'Whey concentrate', 'Butter'],
    keywords: ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'whey', 'casein', 'ghee', 'latte', 'ice cream', 'cheeseburger', 'milkshake', 'kefir'],
    safeAthleticSubstitutes: ['Almond milk', 'Oat milk', 'Whey Protein Isolate (99% lactose-free)', 'Pea Protein Isolate'],
    crossContaminationRisks: ['Processed protein snack bars', 'Flavored recovery shakes'],
    digestiveImpact: 'Fermentation of undigested disaccharides by colonic bacteria causing bloating, osmotic diarrhea, and abdominal cramping.',
    severity: 'moderate',
  },
  {
    id: 'soy',
    name: 'Soy (Soybean Proteins)',
    commonSources: ['Soy protein isolate', 'Tofu', 'Soy sauce', 'Edamame'],
    keywords: ['soy', 'tofu', 'edamame', 'tempeh', 'miso', 'tamari'],
    safeAthleticSubstitutes: ['Pea protein isolate', 'Hemp protein', 'Coconut aminos', 'Pastured poultry'],
    crossContaminationRisks: ['Protein bars', 'Commercial vegetable oil blends'],
    digestiveImpact: 'Allergic IgE-mediated histamine reactions or eosinophilic gastroenteritis in sensitized runners.',
    severity: 'high',
  },
  {
    id: 'nuts',
    name: 'Tree Nuts & Peanuts',
    commonSources: ['Almonds', 'Walnuts', 'Cashews', 'Pecans', 'Peanuts'],
    keywords: ['almond', 'walnut', 'cashew', 'pecan', 'pistachio', 'hazelnut', 'macadamia', 'peanut', 'nut butter', 'praline'],
    safeAthleticSubstitutes: ['Pumpkin seeds', 'Sunflower seeds', 'Tahini (sesame-free check)', 'Avocado', 'Chia seeds'],
    crossContaminationRisks: ['Trail mixes', 'Energy bars', 'Bakery toppings'],
    digestiveImpact: 'Potential rapid-onset IgE anaphylaxis, hives, and airway swelling requiring strict avoidance.',
    severity: 'high',
  },
  {
    id: 'eggs',
    name: 'Eggs',
    commonSources: ['Whole eggs', 'Egg whites', 'Mayonnaise', 'Baked goods'],
    keywords: ['egg', 'omelet', 'omelette', 'mayo', 'mayonnaise', 'meringue', 'custard', 'frittata'],
    safeAthleticSubstitutes: ['Tofu scramble', 'Greek yogurt (if dairy-safe)', 'Flax/chia binding gel', 'Plant protein'],
    crossContaminationRisks: ['Brioche buns', 'Fresh egg pasta', 'Protein pancakes'],
    digestiveImpact: 'Allergic GI distress or cutaneous flares in egg-sensitized athletes.',
    severity: 'high',
  },
  {
    id: 'seafood',
    name: 'Fish & Shellfish',
    commonSources: ['Salmon', 'Tuna', 'Shrimp', 'Crab', 'Lobster'],
    keywords: ['salmon', 'tuna', 'cod', 'tilapia', 'mackerel', 'sardine', 'trout', 'fish', 'shrimp', 'prawn', 'crab', 'lobster', 'scallop', 'oyster', 'clam', 'mussel'],
    safeAthleticSubstitutes: ['Algae oil Omega-3', 'Pastured poultry', 'Lentils', 'Chia & flax seeds'],
    crossContaminationRisks: ['Shared frying oils', 'Fish sauce marinades'],
    digestiveImpact: 'Acute histamine release, GI cramping, or anaphylactic risk in sensitized athletes.',
    severity: 'high',
  },
  {
    id: 'sesame',
    name: 'Sesame',
    commonSources: ['Sesame seeds', 'Tahini', 'Hummus', 'Sesame oil'],
    keywords: ['sesame', 'tahini', 'hummus', 'halva'],
    safeAthleticSubstitutes: ['Olive oil', 'Avocado dip', 'Pumpkin seed butter'],
    crossContaminationRisks: ['Seeded buns', 'Granola bars'],
    digestiveImpact: 'IgE-mediated systemic allergic reactions.',
    severity: 'high',
  },
  {
    id: 'sulfites',
    name: 'Sulfites',
    commonSources: ['Dried fruits', 'Wine', 'Processed sauces'],
    keywords: ['sulfite', 'wine', 'dried apricot', 'raisin', 'vinegar'],
    safeAthleticSubstitutes: ['Fresh berries', 'Bananas', 'Unsulfured organic dried mango'],
    crossContaminationRisks: ['Bulk dried fruit bins'],
    digestiveImpact: 'May trigger exercise-induced bronchoconstriction in asthmatic runners.',
    severity: 'moderate',
  },
];

const VEGAN_EXCLUSION_KEYWORDS = [
  'chicken', 'beef', 'steak', 'pork', 'bacon', 'turkey', 'duck', 'lamb', 'veal', 'ham', 'sausage',
  'salmon', 'tuna', 'cod', 'tilapia', 'mackerel', 'sardine', 'trout', 'fish', 'shrimp', 'prawn', 'crab', 'lobster', 'scallop', 'oyster',
  'egg', 'milk', 'cheese', 'yogurt', 'butter', 'cream', 'whey', 'casein', 'ghee', 'honey', 'gelatin', 'burger',
];

const VEGETARIAN_EXCLUSION_KEYWORDS = [
  'chicken', 'beef', 'steak', 'pork', 'bacon', 'turkey', 'duck', 'lamb', 'veal', 'ham', 'sausage',
  'salmon', 'tuna', 'cod', 'tilapia', 'mackerel', 'sardine', 'trout', 'fish', 'shrimp', 'prawn', 'crab', 'lobster', 'scallop', 'oyster', 'gelatin',
];

function matchesAnyKeyword(lowerName: string, keywords: string[]): boolean {
  return keywords.some((kw) => lowerName.includes(kw));
}

export function detectAllergens(itemName: string): string[] {
  const lower = itemName.toLowerCase();
  const detected: string[] = [];
  for (const profile of ALLERGEN_CATALOG) {
    if (matchesAnyKeyword(lower, profile.keywords)) {
      detected.push(profile.id);
    }
  }
  return detected;
}

export function getAllergenProfile(allergenId: string): AllergenProfile | undefined {
  const normalized = allergenId.toLowerCase().trim();
  return ALLERGEN_CATALOG.find((p) => p.id === normalized);
}

export function getSafeSubstitutes(allergenId: string): string[] {
  return getAllergenProfile(allergenId)?.safeAthleticSubstitutes ?? [];
}

export function isItemSafeForDiet(itemName: string, restrictions: string[]): boolean {
  const lower = itemName.toLowerCase();
  for (const rawRestriction of restrictions) {
    const r = rawRestriction.toLowerCase().trim();
    if (!r) continue;
    if (r === 'gluten-free' || r === 'gluten') {
      const gluten = ALLERGEN_CATALOG.find((p) => p.id === 'gluten')!;
      if (matchesAnyKeyword(lower, gluten.keywords)) return false;
    } else if (r === 'dairy-free' || r === 'lactose-free' || r === 'lactose' || r === 'dairy') {
      const lactose = ALLERGEN_CATALOG.find((p) => p.id === 'lactose')!;
      if (matchesAnyKeyword(lower, lactose.keywords)) return false;
    } else if (r === 'soy-free' || r === 'soy') {
      const soy = ALLERGEN_CATALOG.find((p) => p.id === 'soy')!;
      if (matchesAnyKeyword(lower, soy.keywords)) return false;
    } else if (r === 'nut-free' || r === 'nuts' || r === 'peanut-free') {
      const nuts = ALLERGEN_CATALOG.find((p) => p.id === 'nuts')!;
      if (matchesAnyKeyword(lower, nuts.keywords)) return false;
    } else if (r === 'egg-free' || r === 'eggs') {
      const eggs = ALLERGEN_CATALOG.find((p) => p.id === 'eggs')!;
      if (matchesAnyKeyword(lower, eggs.keywords)) return false;
    } else if (r === 'seafood-free' || r === 'fish-free' || r === 'shellfish-free') {
      const seafood = ALLERGEN_CATALOG.find((p) => p.id === 'seafood')!;
      if (matchesAnyKeyword(lower, seafood.keywords)) return false;
    } else if (r === 'sesame-free' || r === 'sesame') {
      const sesame = ALLERGEN_CATALOG.find((p) => p.id === 'sesame')!;
      if (matchesAnyKeyword(lower, sesame.keywords)) return false;
    } else if (r === 'sulfite-free' || r === 'sulfites') {
      const sulfites = ALLERGEN_CATALOG.find((p) => p.id === 'sulfites')!;
      if (matchesAnyKeyword(lower, sulfites.keywords)) return false;
    } else if (r === 'vegan') {
      if (matchesAnyKeyword(lower, VEGAN_EXCLUSION_KEYWORDS)) return false;
    } else if (r === 'vegetarian') {
      if (matchesAnyKeyword(lower, VEGETARIAN_EXCLUSION_KEYWORDS)) return false;
    }
  }
  return true;
}

export function filterSafeFoods<T extends { name: string }>(items: T[], restrictions: string[]): T[] {
  if (!restrictions || restrictions.length === 0) return items;
  return items.filter((item) => isItemSafeForDiet(item.name, restrictions));
}

export function auditFoodListAllergens(itemNames: string[]): AllergenAuditReport {
  const flaggedItems: Array<{ itemName: string; allergens: string[] }> = [];
  const uniqueSet = new Set<string>();

  for (const name of itemNames) {
    const allergens = detectAllergens(name);
    if (allergens.length > 0) {
      flaggedItems.push({ itemName: name, allergens });
      for (const a of allergens) uniqueSet.add(a);
    }
  }

  return {
    checkedItems: itemNames.length,
    flaggedItems,
    uniqueAllergens: Array.from(uniqueSet),
    isFullySafe: flaggedItems.length === 0,
  };
}
