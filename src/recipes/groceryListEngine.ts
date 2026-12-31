import type { Recipe } from './recipeDatabase';

export interface CategorizedGroceryList {
  produce: string[];
  proteinAndMeat: string[];
  bulkGrainsAndPantry: string[];
  dairyAndAlternatives: string[];
  supplementsAndHydration: string[];
}

function classifyIngredient(ingredient: string): keyof CategorizedGroceryList {
  const lower = ingredient.toLowerCase();
  if (
    lower.includes('whey') ||
    lower.includes('protein powder') ||
    lower.includes('protein blend') ||
    lower.includes('creatine') ||
    lower.includes('electrolyte') ||
    lower.includes('tart cherry juice')
  ) {
    return 'supplementsAndHydration';
  }
  if (
    lower.includes('milk') ||
    lower.includes('yogurt') ||
    lower.includes('cheese') ||
    lower.includes('butter')
  ) {
    return 'dairyAndAlternatives';
  }
  if (
    lower.includes('salmon') ||
    lower.includes('chicken') ||
    lower.includes('egg') ||
    lower.includes('tofu') ||
    lower.includes('beef') ||
    lower.includes('turkey')
  ) {
    return 'proteinAndMeat';
  }
  if (
    lower.includes('oat') ||
    lower.includes('quinoa') ||
    lower.includes('rice') ||
    lower.includes('chia') ||
    lower.includes('honey') ||
    lower.includes('olive oil') ||
    lower.includes('salt') ||
    lower.includes('pepper') ||
    lower.includes('turmeric') ||
    lower.includes('cinnamon') ||
    lower.includes('bread') ||
    lower.includes('flax') ||
    lower.includes('cocoa') ||
    lower.includes('pumpkin seed') ||
    lower.includes('almond butter') ||
    lower.includes('chickpea') ||
    lower.includes('rosemary') ||
    lower.includes('thyme')
  ) {
    return 'bulkGrainsAndPantry';
  }
  return 'produce';
}

export function generateWeeklyGroceryList(): CategorizedGroceryList {
  return {
    produce: [
      'Bananas (2 bunches)',
      'Wild Blueberries (frozen)',
      'Baby Spinach (2 tubs)',
      'Broccoli Florets',
      'Sweet Potatoes (2kg)',
      'Hass Avocados (4)',
      'Lemons (4)',
    ],
    proteinAndMeat: [
      'Wild Salmon Fillets (600g)',
      'Free-Range Chicken Breast (1kg)',
      'Pasture-Raised Eggs (2 dozen)',
      'Firm Organic Tofu (2 packs)',
    ],
    bulkGrainsAndPantry: [
      'Rolled Oats (1kg)',
      'Tri-Color Quinoa (500g)',
      'Brown Jasmine Rice (1kg)',
      'Chia Seeds',
      'Raw Honey',
      'Extra Virgin Olive Oil',
    ],
    dairyAndAlternatives: ['Unsweetened Almond Milk (2L)', '0% Greek Yogurt (1kg)'],
    supplementsAndHydration: [
      'Pure Creatine Monohydrate',
      'Whey Isolate Powder',
      'Electrolyte Hydration Salts',
      'Tart Cherry Extract',
    ],
  };
}

export function generateGroceryListFromRecipes(recipes: Recipe[]): CategorizedGroceryList {
  const buckets: Record<keyof CategorizedGroceryList, Map<string, number>> = {
    produce: new Map(),
    proteinAndMeat: new Map(),
    bulkGrainsAndPantry: new Map(),
    dairyAndAlternatives: new Map(),
    supplementsAndHydration: new Map(),
  };

  for (const recipe of recipes) {
    for (const rawIng of recipe.ingredients) {
      const cleaned = rawIng.trim();
      if (!cleaned) continue;
      const category = classifyIngredient(cleaned);
      buckets[category].set(cleaned, (buckets[category].get(cleaned) ?? 0) + 1);
    }
  }

  const format = (map: Map<string, number>) =>
    Array.from(map.entries()).map(([name, count]) => (count > 1 ? `${name} (x${count})` : name));

  return {
    produce: format(buckets.produce),
    proteinAndMeat: format(buckets.proteinAndMeat),
    bulkGrainsAndPantry: format(buckets.bulkGrainsAndPantry),
    dairyAndAlternatives: format(buckets.dairyAndAlternatives),
    supplementsAndHydration: format(buckets.supplementsAndHydration),
  };
}

export function filterOutPantryItems(
  list: CategorizedGroceryList,
  ownedItems: string[]
): CategorizedGroceryList {
  const owned = ownedItems.map((i) => i.toLowerCase().trim()).filter(Boolean);
  const keep = (item: string) => !owned.some((o) => item.toLowerCase().includes(o));

  return {
    produce: list.produce.filter(keep),
    proteinAndMeat: list.proteinAndMeat.filter(keep),
    bulkGrainsAndPantry: list.bulkGrainsAndPantry.filter(keep),
    dairyAndAlternatives: list.dairyAndAlternatives.filter(keep),
    supplementsAndHydration: list.supplementsAndHydration.filter(keep),
  };
}
