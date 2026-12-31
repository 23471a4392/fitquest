// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { algorithmicAudio } from '../src/engine/audioSynthesizer';
import { soundEngine } from '../src/utils/audioSystem';

describe('Algorithmic Audio & SoundEngine Integration', () => {
  it('handles missing AudioContext safely in headless/SSR environments', () => {
    expect(() => algorithmicAudio.playTone(440, 0.2)).not.toThrow();
    expect(() => algorithmicAudio.playHarmonicCombo(4)).not.toThrow();
    expect(() => soundEngine.playComboMilestone(5)).not.toThrow();
  });

  it('invokes algorithmicAudio harmonic chords when sound is enabled and suppresses when muted', () => {
    const chordSpy = vi.spyOn(algorithmicAudio, 'playSpeedBoostChord');
    const comboSpy = vi.spyOn(algorithmicAudio, 'playHarmonicCombo');

    soundEngine.setSoundEnabled(true);
    soundEngine.playPowerUp();
    soundEngine.playComboMilestone(3);
    expect(chordSpy).toHaveBeenCalledTimes(1);
    expect(comboSpy).toHaveBeenCalledWith(3, expect.any(Number));

    chordSpy.mockClear();
    comboSpy.mockClear();
    soundEngine.setSoundEnabled(false);
    soundEngine.playPowerUp();
    soundEngine.playComboMilestone(6);
    expect(chordSpy).not.toHaveBeenCalled();
    expect(comboSpy).not.toHaveBeenCalled();

    soundEngine.setSoundEnabled(true);
    chordSpy.mockRestore();
    comboSpy.mockRestore();
  });
});
