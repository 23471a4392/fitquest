// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  MICRONUTRIENTS_CATALOG,
  computeMicronutrientCoverage,
  getMicronutrientById,
  getMicronutrientsByCategory,
  getNutrientPairingAdvice,
} from '../src/database/micronutrients';

describe('Expanded Micronutrients & RDI/UL Coverage Analyzer', () => {
  it('includes 13 athletic micronutrients across all categories', () => {
    expect(MICRONUTRIENTS_CATALOG.length).toBe(13);
    expect(getMicronutrientById('vit_b12')?.unit).toBe('mcg');
    expect(getMicronutrientsByCategory('fatty_acid').length).toBe(1);
    expect(getNutrientPairingAdvice('vit_d3', 'vit_k2')).toContain('BONE SYNERGY');
    expect(getNutrientPairingAdvice('iron', 'vit_c')).toContain('EXCELLENT SYNERGY');
    expect(getNutrientPairingAdvice('zinc', 'calcium')).toContain('COMPETITIVE INHIBITION');
  });

  it('flags deficient, optimal, and excess upper-limit intakes accurately', () => {
    const report = computeMicronutrientCoverage({
      sodiumMg: 4200,
      potassiumMg: 3900,
      micronutrients: {
        vitaminC_mg: 140,
        vitaminD_IU: 2200,
        vitaminE_mg: 16,
        vitaminK_mcg: 130,
        vitaminB12_mcg: 5,
        folate_mcg: 420,
        calciumMg: 1050,
        magnesiumMg: 430,
        ironMg: 4,
        zincMg: 14,
      },
    });

    expect(report.excessIds).toContain('sodium');
    expect(report.deficientIds).toContain('iron');
    expect(report.items.find((i) => i.id === 'vit_c')?.status).toBe('optimal');
    expect(report.overallScore).toBeGreaterThan(70);
  });
});
