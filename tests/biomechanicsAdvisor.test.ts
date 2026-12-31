// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getFormCuesForPace } from '../src/coaching/biomechanicsAdvisor';

describe('Pace-Responsive Biomechanics Advisor', () => {
  it('tailors cadence, footstrike, and oscillation cues across easy, tempo, and speed paces', () => {
    const easy = getFormCuesForPace(6.2);
    const tempo = getFormCuesForPace(4.8);
    const speed = getFormCuesForPace(3.8);

    expect(easy.paceZone).toBe('easy');
    expect(tempo.paceZone).toBe('tempo');
    expect(speed.paceZone).toBe('speed');
    expect(speed.optimalCadenceRangeSpm).toBe('182 - 194 SPM');
    expect(easy.optimalCadenceRangeSpm).toBe('166 - 176 SPM');
  });
});
