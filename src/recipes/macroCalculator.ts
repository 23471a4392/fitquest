export interface MacroTargets {
  dailyCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  waterLiters: number;
  trainingWaterLiters?: number;
  proteinPct?: number;
  carbsPct?: number;
  fatPct?: number;
}

export interface MealMacroAllocation {
  breakfast: { calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number };
  lunch: { calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number };
  dinner: { calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number };
  snack: { calories: number; proteinGrams: number; carbsGrams: number; fatGrams: number };
}

export function calculatePersonalizedMacros(
  weightKg: number,
  goal: 'weight_loss' | 'maintain_weight' | 'fitness' | 'healthy_lifestyle',
  weeklyMileageKm: number
): MacroTargets {
  const safeWeight = Number.isFinite(weightKg) ? Math.max(35, Math.min(220, weightKg)) : 70;
  const safeMileage = Number.isFinite(weeklyMileageKm) ? Math.max(0, Math.min(250, weeklyMileageKm)) : 0;

  let baseCal = safeWeight * 30;
  if (goal === 'weight_loss') baseCal -= 400;
  else if (goal === 'fitness') baseCal += 300;
  else if (goal === 'maintain_weight') baseCal += 0;

  const runningCalPerDay = (safeMileage * 65) / 7;
  const totalCal = Math.max(1200, Math.round(baseCal + runningCalPerDay));

  const proteinFactor = goal === 'weight_loss' ? 2.0 : goal === 'fitness' ? 1.85 : 1.8;
  const proteinG = Math.round(safeWeight * proteinFactor);
  const fatG = Math.max(40, Math.round((totalCal * 0.25) / 9));
  const remainingCalForCarbs = totalCal - proteinG * 4 - fatG * 9;
  const carbsG = Math.max(80, Math.round(remainingCalForCarbs / 4));

  const actualTotal = Math.max(1, proteinG * 4 + carbsG * 4 + fatG * 9);
  const proteinPct = Math.round(((proteinG * 4) / actualTotal) * 100);
  const carbsPct = Math.round(((carbsG * 4) / actualTotal) * 100);
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct);
  const hydrationLiters = Math.round((safeWeight * 0.04 + safeMileage * 0.015) * 10) / 10;

  return {
    dailyCalories: totalCal,
    proteinGrams: proteinG,
    carbsGrams: carbsG,
    fatGrams: fatG,
    waterLiters: hydrationLiters,
    trainingWaterLiters: hydrationLiters,
    proteinPct,
    carbsPct,
    fatPct,
  };
}

export function distributeMacrosAcrossMeals(targets: MacroTargets): MealMacroAllocation {
  const split = (ratio: number) => ({
    calories: Math.round(targets.dailyCalories * ratio),
    proteinGrams: Math.round(targets.proteinGrams * ratio),
    carbsGrams: Math.round(targets.carbsGrams * ratio),
    fatGrams: Math.round(targets.fatGrams * ratio),
  });

  return {
    breakfast: split(0.25),
    lunch: split(0.32),
    dinner: split(0.3),
    snack: split(0.13),
  };
}
