import { ALL_NUTRITION_ITEMS, type UniversalFoodItem } from './nutritionDatabase';

export type RunIntensity = 'easy' | 'tempo' | 'threshold' | 'interval' | 'race';

export interface FuelingProtocol {
  phase: 'pre_event' | 'intra_event' | 'post_event' | 'daily_maintenance';
  timeframe: string;
  carbTargetGramsPerKg: number;
  proteinTargetGramsPerKg: number;
  hydrationMlPerHour: number;
  electrolyteSodiumMgPerHour: number;
  suggestedFoods: string[];
  scientificRationale: string;
}

export interface FuelingPlanOptions {
  intensity?: RunIntensity;
  ambientTempC?: number;
  humidityPct?: number;
  durationMinutes?: number;
}

export interface FuelingRecommendation {
  carbsNeededGrams: number;
  carbsPerHourGrams: number;
  proteinPostRunGrams: number;
  waterMl: number;
  sodiumMg: number;
  potassiumMg: number;
  sweatMultiplier: number;
  strategy: string;
}

export interface GelScheduleEntry {
  minuteMark: number;
  carbsGrams: number;
  waterMl: number;
  sodiumMg: number;
  note: string;
}

export interface CarbLoadDayPlan {
  dayLabel: string;
  carbTargetGrams: number;
  carbPerKg: number;
  hydrationMl: number;
  focus: string;
}

const INTENSITY_CARB_MULT: Record<RunIntensity, number> = {
  easy: 0.85,
  tempo: 1.0,
  threshold: 1.15,
  interval: 1.2,
  race: 1.3,
};

export const SPORTS_FUELING_PROTOCOLS: Record<string, FuelingProtocol> = {
  short_tempo_5k: {
    phase: 'pre_event',
    timeframe: '60-90 mins before',
    carbTargetGramsPerKg: 0.5,
    proteinTargetGramsPerKg: 0.1,
    hydrationMlPerHour: 400,
    electrolyteSodiumMgPerHour: 150,
    suggestedFoods: ['1 Cavendish Banana', '1 Slice Sourdough with Honey', 'Water'],
    scientificRationale:
      'Short fast running relies primarily on liver and muscle glycogen. Minimal fat and fiber prevents GI distress under high-intensity anaerobic threshold work.',
  },
  endurance_half_marathon: {
    phase: 'intra_event',
    timeframe: 'Every 35-45 mins during',
    carbTargetGramsPerKg: 0.8,
    proteinTargetGramsPerKg: 0.0,
    hydrationMlPerHour: 650,
    electrolyteSodiumMgPerHour: 450,
    suggestedFoods: ['Electrolyte Energy Gel (2:1 Glucose:Fructose)', 'Isotonic sports drink'],
    scientificRationale:
      'Dual-transporter carbohydrate blend (SGLT1 and GLUT5) bypasses intestinal saturation, oxidizing up to 90g of exogenous carbs per hour.',
  },
  marathon_ultra: {
    phase: 'intra_event',
    timeframe: 'Every 25-35 mins during',
    carbTargetGramsPerKg: 1.1,
    proteinTargetGramsPerKg: 0.05,
    hydrationMlPerHour: 800,
    electrolyteSodiumMgPerHour: 650,
    suggestedFoods: ['Dual-source hydrogel', 'High-sodium electrolyte mix', 'Banana quarters'],
    scientificRationale:
      'Sustaining 60-90g/hr exogenous carbohydrate prevents hepatic glycogen depletion and delays late-stage neuromuscular fatigue beyond 120 minutes.',
  },
  post_run_anabolic_window: {
    phase: 'post_event',
    timeframe: 'Within 45 mins post-run',
    carbTargetGramsPerKg: 1.0,
    proteinTargetGramsPerKg: 0.35,
    hydrationMlPerHour: 800,
    electrolyteSodiumMgPerHour: 500,
    suggestedFoods: ['Whey Isolate Shake with Blueberries and Tart Cherry', 'Chicken Rice Bowl'],
    scientificRationale:
      'Insulin-independent GLUT4 translocation peaks within 45 minutes of exercise cessation. High-glycemic carbs paired with fast leucine-rich protein rapidly restore glycogen and halt muscle proteolysis.',
  },
};

export function computeSweatMultiplier(ambientTempC = 20, humidityPct = 50): number {
  const safeTemp = Number.isFinite(ambientTempC) ? ambientTempC : 20;
  const safeHumidity = Number.isFinite(humidityPct) ? Math.max(0, Math.min(100, humidityPct)) : 50;
  const tempFactor = safeTemp > 18 ? 1 + (safeTemp - 18) * 0.035 : 0.9;
  const humidityFactor = safeHumidity > 55 ? 1 + (safeHumidity - 55) * 0.006 : 1.0;
  return Math.round(Math.max(0.85, Math.min(1.9, tempFactor * humidityFactor)) * 100) / 100;
}

export function getFuelingRecommendation(
  distanceKm: number,
  userWeightKg: number,
  options: FuelingPlanOptions = {}
): FuelingRecommendation {
  const safeDist = Number.isFinite(distanceKm) && distanceKm > 0 ? distanceKm : 0;
  const safeWeight = Number.isFinite(userWeightKg) && userWeightKg > 0 ? userWeightKg : 70;
  const intensity = options.intensity ?? 'tempo';
  const carbMult = INTENSITY_CARB_MULT[intensity];
  const sweatMultiplier = computeSweatMultiplier(options.ambientTempC, options.humidityPct);
  const estHours = Math.max(0.35, (options.durationMinutes ?? safeDist * 6) / 60);

  if (safeDist <= 5) {
    const carbsNeededGrams = Math.round(safeWeight * 0.5 * carbMult);
    const waterMl = Math.round(450 * sweatMultiplier);
    const sodiumMg = Math.round(200 * sweatMultiplier);
    return {
      carbsNeededGrams,
      carbsPerHourGrams: Math.round(carbsNeededGrams / estHours),
      proteinPostRunGrams: Math.round(safeWeight * 0.25),
      waterMl,
      sodiumMg,
      potassiumMg: Math.round(150 * sweatMultiplier),
      sweatMultiplier,
      strategy: 'Light fast-acting pre-run fuel. No in-run calories required. Focus on post-run hydration.',
    };
  }
  if (safeDist <= 10) {
    const carbsNeededGrams = Math.round(safeWeight * 0.8 * carbMult);
    const waterMl = Math.round(650 * sweatMultiplier);
    const sodiumMg = Math.round(350 * sweatMultiplier);
    return {
      carbsNeededGrams,
      carbsPerHourGrams: Math.round(carbsNeededGrams / estHours),
      proteinPostRunGrams: Math.round(safeWeight * 0.3),
      waterMl,
      sodiumMg,
      potassiumMg: Math.round(240 * sweatMultiplier),
      sweatMultiplier,
      strategy: 'Pre-run complex carbs 2 hours prior. Optional mid-run electrolyte hydration at 5km marker.',
    };
  }

  const baseCarbsPerHr = Math.min(90, Math.max(35, Math.round(safeWeight * 0.8 * carbMult)));
  const carbsNeededGrams = Math.round(baseCarbsPerHr * estHours);
  const waterMl = Math.round(700 * estHours * sweatMultiplier);
  const sodiumMg = Math.round(480 * estHours * sweatMultiplier);

  return {
    carbsNeededGrams,
    carbsPerHourGrams: baseCarbsPerHr,
    proteinPostRunGrams: Math.round(safeWeight * 0.38),
    waterMl,
    sodiumMg,
    potassiumMg: Math.round(280 * estHours * sweatMultiplier),
    sweatMultiplier,
    strategy: 'High carbohydrate loading protocol. Take 30-90g carbs per hour during the run with consistent sodium intake.',
  };
}

export function computeIntraRunGelSchedule(
  durationMinutes: number,
  userWeightKg: number,
  ambientTempC = 20
): GelScheduleEntry[] {
  const safeDuration = Number.isFinite(durationMinutes) ? Math.floor(durationMinutes) : 0;
  if (safeDuration < 60) return [];

  const sweatMult = computeSweatMultiplier(ambientTempC, 55);
  const intervalMin = safeDuration >= 150 ? 30 : 35;
  const targetCarbsPerHr = Math.min(90, Math.max(45, Math.round(Math.max(40, userWeightKg) * 0.85)));
  const carbsPerFeed = Math.round((targetCarbsPerHr * intervalMin) / 60);
  const waterPerFeed = Math.round(220 * sweatMult);
  const sodiumPerFeed = Math.round(240 * sweatMult);

  const schedule: GelScheduleEntry[] = [];
  for (let minute = intervalMin; minute <= safeDuration - 15; minute += intervalMin) {
    schedule.push({
      minuteMark: minute,
      carbsGrams: carbsPerFeed,
      waterMl: waterPerFeed,
      sodiumMg: sodiumPerFeed,
      note:
        minute >= safeDuration * 0.7
          ? 'Late-race feed: pair isotonic gel with water sip to protect pace.'
          : 'Steady-state dual-transporter carb intake (glucose:fructose 2:1).',
    });
  }
  return schedule;
}

export function buildCarbLoadingPlan(days: 1 | 2 | 3, userWeightKg: number): CarbLoadDayPlan[] {
  const safeWeight = Number.isFinite(userWeightKg) && userWeightKg > 0 ? userWeightKg : 70;
  const templates: Array<{ label: string; gPerKg: number; waterPerKg: number; focus: string }> = [
    { label: 'Day -3', gPerKg: 7, waterPerKg: 42, focus: 'Shift to low-fiber rice, oats, bananas; taper volume.' },
    { label: 'Day -2', gPerKg: 9, waterPerKg: 46, focus: 'Maximize muscle glycogen synthesis; moderate protein & low fat.' },
    { label: 'Day -1 (Race Eve)', gPerKg: 10, waterPerKg: 50, focus: 'Simple low-residue carbs + extra electrolytes; early dinner.' },
  ];

  const selected = templates.slice(templates.length - days);
  return selected.map((t) => ({
    dayLabel: t.label,
    carbTargetGrams: Math.round(safeWeight * t.gPerKg),
    carbPerKg: t.gPerKg,
    hydrationMl: Math.round(safeWeight * t.waterPerKg),
    focus: t.focus,
  }));
}

export function recommendFuelingFoods(
  phase: 'pre_event' | 'intra_event' | 'post_event',
  limit = 6
): UniversalFoodItem[] {
  const safeLimit = Math.max(1, Math.min(25, limit));
  const pool = ALL_NUTRITION_ITEMS.filter((item) => item.isHealthy);

  const scored = pool.map((item) => {
    let score = item.sportsNutritionScore * 0.5;
    if (phase === 'pre_event') {
      score += item.carbsGrams * 0.8 - item.fatGrams * 1.2 - item.fiberGrams * 0.5;
      if (item.digestibilitySpeed === 'fast') score += 12;
    } else if (phase === 'intra_event') {
      score += item.carbsGrams * 0.9 + (item.hydrationIndex ?? 80) * 0.2 - item.fatGrams * 2 - item.fiberGrams * 1.8;
      if (item.category === 'Beverages' || item.category === 'Fruits') score += 10;
    } else {
      score += item.proteinGrams * 1.4 + item.carbsGrams * 0.5 + item.potassiumMg * 0.02;
    }
    return { item, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, safeLimit).map((entry) => entry.item);
}
