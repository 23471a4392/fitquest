export interface Recipe {
  id: string;
  title: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'smoothie';
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  idealTiming: 'pre_run' | 'post_run' | 'recovery' | 'anytime';
  dietTags?: string[];
  ingredients: string[];
  instructions: string[];
  athleticBenefits: string[];
}

export const ATHLETIC_RECIPES: Recipe[] = [
  {
    id: 'rec_1',
    title: 'High-Performance Power Oatmeal Bowl',
    category: 'breakfast',
    prepTimeMinutes: 5,
    cookTimeMinutes: 5,
    servings: 1,
    calories: 420,
    proteinGrams: 22,
    carbsGrams: 64,
    fatGrams: 9,
    fiberGrams: 11,
    idealTiming: 'pre_run',
    dietTags: ['vegetarian', 'gluten-free'],
    ingredients: [
      '1 cup Rolled Whole Oats',
      '1 scoop Vanilla Whey or Plant Protein Isolate',
      '1/2 cup Fresh Wild Blueberries',
      '1 tbsp Chia Seeds',
      '1 tbsp Pure Raw Honey',
      '1 cup Unsweetened Almond Milk',
    ],
    instructions: [
      'Simmer rolled oats in almond milk over medium heat for 4-5 minutes.',
      'Remove from heat and vigorously whisk in protein powder until silky.',
      'Top with wild blueberries, chia seeds, and a drizzle of honey.',
      'Serve warm 90 minutes before prolonged tempo runs.',
    ],
    athleticBenefits: [
      'Beta-glucan soluble fiber delivers stable glucose for 3+ hours.',
      'Chia seeds hold 10x their weight in water, supporting hydration.',
      'Blueberry anthocyanins suppress running exercise oxidative damage.',
    ],
  },
  {
    id: 'rec_2',
    title: 'Post-Run Wild Salmon Quinoa Recovery Bowl',
    category: 'dinner',
    prepTimeMinutes: 10,
    cookTimeMinutes: 15,
    servings: 1,
    calories: 580,
    proteinGrams: 42,
    carbsGrams: 52,
    fatGrams: 22,
    fiberGrams: 8,
    idealTiming: 'post_run',
    dietTags: ['gluten-free', 'dairy-free'],
    ingredients: [
      '180g Wild Sockeye Salmon Fillet',
      '1 cup Cooked Tri-Color Quinoa',
      '2 cups Steamed Baby Spinach & Broccoli',
      '1/2 Hass Avocado sliced',
      '1 tbsp Extra Virgin Olive Oil & Lemon Dressing',
      'Pinch of Flaky Sea Salt & Black Pepper',
    ],
    instructions: [
      'Pan-sear salmon in olive oil for 4 minutes per side until flaky.',
      'Warm cooked quinoa and toss with steamed greens.',
      'Plate quinoa base, place salmon on top, and garnish with sliced avocado.',
      'Drizzle with fresh lemon juice and sea salt.',
    ],
    athleticBenefits: [
      'High EPA/DHA Omega-3s accelerate muscle membrane repair.',
      'Quinoa provides complete amino acid profile for tissue reconstruction.',
      'Spinach nitrates facilitate post-workout blood flow and lactate clearance.',
    ],
  },
  {
    id: 'rec_3',
    title: 'Grilled Herb Chicken with Sweet Potato Mash',
    category: 'lunch',
    prepTimeMinutes: 10,
    cookTimeMinutes: 20,
    servings: 1,
    calories: 520,
    proteinGrams: 46,
    carbsGrams: 58,
    fatGrams: 10,
    fiberGrams: 7,
    idealTiming: 'post_run',
    dietTags: ['gluten-free', 'dairy-free'],
    ingredients: [
      '200g Lean Chicken Breast',
      '1 Large Roasted Sweet Potato (mashed)',
      '1 cup Steamed Green Asparagus',
      '1 tsp Rosemary, Thyme, & Minced Garlic',
      '1 tsp Olive Oil',
    ],
    instructions: [
      'Marinate chicken breast with herbs, garlic, and olive oil.',
      'Grill or bake at 200°C (400°F) for 18 minutes until juicy.',
      'Mash roasted sweet potato with a pinch of salt.',
      'Serve chicken sliced over sweet potato with tender asparagus spears.',
    ],
    athleticBenefits: [
      '31g bioavailable leucine-dense protein triggers muscle synthesis.',
      'Complex sweet potato starches reload depleted liver & muscle glycogen.',
      'Asparagine supports renal fluid balance and electrolyte equilibrium.',
    ],
  },
  {
    id: 'rec_4',
    title: 'Tart Cherry & Plant Protein Recovery Smoothie',
    category: 'smoothie',
    prepTimeMinutes: 5,
    cookTimeMinutes: 0,
    servings: 1,
    calories: 320,
    proteinGrams: 28,
    carbsGrams: 42,
    fatGrams: 4,
    fiberGrams: 6,
    idealTiming: 'post_run',
    dietTags: ['vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      '1 cup Unsweetened Tart Cherry Juice',
      '1 frozen Cavendish Banana',
      '1 scoop Pea & Rice Protein Blend',
      '1 cup Baby Spinach',
      '1 tbsp Ground Flaxseed',
    ],
    instructions: [
      'Add tart cherry juice and spinach to a high-speed blender.',
      'Blend briefly until leafy greens are fully liquefied.',
      'Add banana, protein powder, and flaxseed; blend 45 seconds.',
    ],
    athleticBenefits: [
      'Tart cherry anthocyanins blunt delayed-onset muscle soreness (DOMS).',
      'Rapid liquid digestion optimizes the 45-minute post-run GLUT4 window.',
    ],
  },
  {
    id: 'rec_5',
    title: 'Mediterranean Chickpea & Tofu Power Salad',
    category: 'lunch',
    prepTimeMinutes: 12,
    cookTimeMinutes: 10,
    servings: 1,
    calories: 470,
    proteinGrams: 26,
    carbsGrams: 48,
    fatGrams: 18,
    fiberGrams: 12,
    idealTiming: 'recovery',
    dietTags: ['vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      '150g Firm Organic Tofu cubed',
      '3/4 cup Cooked Chickpeas',
      '1 cup Baby Spinach & Cucumber',
      '1 tbsp Extra Virgin Olive Oil',
      '1/2 Lemon juiced',
      '1/2 tsp Turmeric & Black Pepper',
    ],
    instructions: [
      'Sear tofu cubes with turmeric and black pepper until golden.',
      'Toss warm chickpeas, crisp cucumber, and spinach with lemon olive oil dressing.',
      'Top with golden tofu cubes and serve chilled or warm.',
    ],
    athleticBenefits: [
      'Vitamin C from lemon triples non-heme iron absorption from spinach and legumes.',
      'Piperine enhances curcumin anti-inflammatory recovery bioavailability.',
    ],
  },
  {
    id: 'rec_6',
    title: 'Pre-Run Sourdough Banana Honey Toast',
    category: 'breakfast',
    prepTimeMinutes: 3,
    cookTimeMinutes: 2,
    servings: 1,
    calories: 290,
    proteinGrams: 7,
    carbsGrams: 59,
    fatGrams: 3,
    fiberGrams: 4,
    idealTiming: 'pre_run',
    dietTags: ['vegetarian', 'dairy-free'],
    ingredients: [
      '2 slices Artisan Sourdough Bread',
      '1 ripe Cavendish Banana sliced',
      '1 tbsp Raw Honey',
      'Pinch of Sea Salt',
    ],
    instructions: [
      'Toast sourdough until lightly crisp.',
      'Layer banana slices, drizzle honey, and finish with a pinch of sea salt.',
    ],
    athleticBenefits: [
      'Minimal fat and low residue prevent GI cramping during tempo efforts.',
      'Provides dual-source glucose and fructose for steady pace output.',
    ],
  },
  {
    id: 'rec_7',
    title: 'Greek Yogurt Berry & Pumpkin Seed Parfait',
    category: 'snack',
    prepTimeMinutes: 4,
    cookTimeMinutes: 0,
    servings: 1,
    calories: 270,
    proteinGrams: 24,
    carbsGrams: 26,
    fatGrams: 8,
    fiberGrams: 4,
    idealTiming: 'recovery',
    dietTags: ['vegetarian', 'gluten-free'],
    ingredients: [
      '200g 0% Plain Greek Yogurt',
      '1/2 cup Fresh Strawberries',
      '2 tbsp Raw Pumpkin Seeds',
      '1 tsp Cinnamon',
    ],
    instructions: [
      'Spoon chilled Greek yogurt into a bowl.',
      'Top with halved strawberries, pumpkin seeds, and cinnamon.',
    ],
    athleticBenefits: [
      'Slow-digesting casein sustains overnight muscle protein synthesis.',
      'Pumpkin seeds supply elemental magnesium and zinc for cramp prevention.',
    ],
  },
  {
    id: 'rec_8',
    title: 'No-Bake Date & Rolled Oat Energy Bites',
    category: 'snack',
    prepTimeMinutes: 10,
    cookTimeMinutes: 0,
    servings: 2,
    calories: 240,
    proteinGrams: 8,
    carbsGrams: 34,
    fatGrams: 9,
    fiberGrams: 5,
    idealTiming: 'anytime',
    dietTags: ['vegan', 'gluten-free', 'dairy-free'],
    ingredients: [
      '1 cup Rolled Oats',
      '6 Medjool Dates pitted',
      '2 tbsp Almond Butter',
      '1 tbsp Chia Seeds',
      '1 tbsp Cocoa Powder',
    ],
    instructions: [
      'Pulse dates and oats in a food processor until tacky.',
      'Mix in almond butter, chia seeds, and cocoa powder.',
      'Roll into 1-inch bites and chill 20 minutes before packing.',
    ],
    athleticBenefits: [
      'Portable carb-dense snack for long-run mornings or mid-day energy dips.',
    ],
  },
];

export function getRecipeById(id: string): Recipe | undefined {
  return ATHLETIC_RECIPES.find((r) => r.id === id);
}

export function filterRecipesByTiming(
  timing: 'pre_run' | 'post_run' | 'recovery' | 'anytime'
): Recipe[] {
  return ATHLETIC_RECIPES.filter((r) => r.idealTiming === timing);
}

export function filterRecipesByMaxPrepTime(maxTotalMinutes: number): Recipe[] {
  return ATHLETIC_RECIPES.filter((r) => r.prepTimeMinutes + r.cookTimeMinutes <= maxTotalMinutes);
}

export function searchRecipes(query: string, dietTag?: string): Recipe[] {
  const q = query.toLowerCase().trim();
  const tag = dietTag?.toLowerCase().trim();

  return ATHLETIC_RECIPES.filter((recipe) => {
    if (tag && !(recipe.dietTags ?? []).some((t) => t.toLowerCase() === tag)) {
      return false;
    }
    if (!q) return true;
    return (
      recipe.title.toLowerCase().includes(q) ||
      recipe.category.toLowerCase().includes(q) ||
      recipe.ingredients.some((i) => i.toLowerCase().includes(q))
    );
  });
}

export function scaleRecipeServings(recipe: Recipe, targetServings: number): Recipe {
  const safeTarget = Number.isFinite(targetServings) && targetServings > 0 ? targetServings : 1;
  const factor = safeTarget / Math.max(1, recipe.servings);
  return {
    ...recipe,
    servings: safeTarget,
    calories: Math.round(recipe.calories * factor),
    proteinGrams: Math.round(recipe.proteinGrams * factor * 10) / 10,
    carbsGrams: Math.round(recipe.carbsGrams * factor * 10) / 10,
    fatGrams: Math.round(recipe.fatGrams * factor * 10) / 10,
    fiberGrams: Math.round(recipe.fiberGrams * factor * 10) / 10,
  };
}
