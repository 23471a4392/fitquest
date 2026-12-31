import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MetabolicLabScreen } from '../src/components/MetabolicLabScreen';

describe('MetabolicLabScreen UI', () => {
  it('computes live BMR, VO2Max, and updates substrate fuel mix on intensity change', () => {
    render(
      <MetabolicLabScreen
        player={{
          name: 'Alex',
          age: 28,
          heightCm: 178,
          currentWeightKg: 76,
          targetWeightKg: 71,
          fitnessGoal: 'weight_loss',
          initialBMI: 24.0,
          initialBMICategory: 'Normal',
        }}
        onBack={vi.fn()}
        onPlayNow={vi.fn()}
      />
    );

    expect(screen.getByText(/Metabolic & Biometrics Lab/i)).toBeTruthy();
    expect(screen.getByText(/kcal BMR/i)).toBeTruthy();
    expect(screen.getAllByText(/VO2Max/i).length).toBeGreaterThanOrEqual(2);

    const slider = screen.getByLabelText(/Exercise Intensity VO2Max Percent/i);
    fireEvent.change(slider, { target: { value: '90' } });
    expect(screen.getByText(/90% VO2Max Effort/i)).toBeTruthy();
  });
});
