// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  INJURY_PREVENTION_GUIDES,
  assessPainTriage,
  getInjuryGuide,
  getInjuryGuidesBySymptom,
} from '../src/training/injuryPrevention';

describe('Injury Prevention Guides & Pain Triage', () => {
  it('supports lookup by name/id and symptom search across 5 injury guides', () => {
    expect(INJURY_PREVENTION_GUIDES.length).toBe(5);
    expect(getInjuryGuide('achilles')?.id).toBe('achilles');
    expect(getInjuryGuidesBySymptom('heel').length).toBeGreaterThanOrEqual(1);
    expect(getInjuryGuidesBySymptom('knee').length).toBeGreaterThanOrEqual(2);
  });

  it('triages pain levels and gait alteration safely', () => {
    expect(assessPainTriage(1, false).status).toBe('green');
    expect(assessPainTriage(4, false).status).toBe('amber');
    expect(assessPainTriage(2, true).status).toBe('red');
    expect(assessPainTriage(7, false).status).toBe('red');
  });
});
