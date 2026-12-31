// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  analyzeElectrolyteBalance,
  buildPostRunRehydrationPlan,
  rankHydratingBeverages,
} from '../src/database/hydrationElectrolytes';
import { ALL_NUTRITION_ITEMS } from '../src/database/nutritionDatabase';

describe('Hydration Index & Electrolyte Balance Engine', () => {
  it('flags sodium-heavy vs balanced vs low electrolyte selections', () => {
    const junk = ALL_NUTRITION_ITEMS.find((i) => !i.isHealthy && i.sodiumMg > 900)!;
    const balanced = ALL_NUTRITION_ITEMS.find((i) => i.isHealthy && i.potassiumMg >= 300 && i.sodiumMg < 150)!;

    expect(analyzeElectrolyteBalance([junk]).balanceStatus).toBe('sodium_heavy');
    expect(analyzeElectrolyteBalance([balanced]).balanceStatus).toBe('optimal');
    expect(analyzeElectrolyteBalance([]).balanceStatus).toBe('low_electrolytes');
  });

  it('ranks beverages by hydration index and sports nutrition score', () => {
    const ranked = rankHydratingBeverages(5);
    expect(ranked.length).toBe(5);
    expect(ranked.every((b) => b.category === 'Beverages')).toBe(true);
  });

  it('applies 150% ACSM post-run fluid replacement rule across 4 hours', () => {
    const plan = buildPostRunRehydrationPlan(72, 70.8, 1000);
    expect(plan.fluidLossMl).toBe(1200);
    expect(plan.replacementTargetMl).toBe(1800);
    expect(plan.sodiumTargetMg).toBe(1200);
    expect(plan.hourlySipScheduleMl.length).toBe(4);
    expect(plan.hourlySipScheduleMl[0]).toBeGreaterThan(plan.hourlySipScheduleMl[3]);
    expect(plan.recommendedBeverages.length).toBe(4);
  });
});
