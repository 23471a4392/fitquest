import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TrainingPlannerScreen } from '../src/components/TrainingPlannerScreen';

describe('TrainingPlannerScreen UI', () => {
  it('generates 12-week plan, updates race target, and recomputes pacing and workouts', () => {
    render(
      <TrainingPlannerScreen
        player={{
          name: 'Alex',
          age: 30,
          heightCm: 175,
          currentWeightKg: 74,
          targetWeightKg: 70,
          fitnessGoal: 'fitness',
          initialBMI: 24.2,
          initialBMICategory: 'Normal',
        }}
        onBack={vi.fn()}
        onPlayNow={vi.fn()}
      />
    );

    expect(screen.getByText(/12-Week Adaptive Training Planner/i)).toBeTruthy();
    expect(screen.getByText(/Week 12/i)).toBeTruthy();
    expect(screen.getByText(/ACWR Ratio/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Half Marathon' }));
    expect(screen.getByText(/Half Marathon/i, { selector: 'h2' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'speed' }));
    expect(screen.getByText(/Today's Prescribed Workout:/i)).toBeTruthy();
  });
});
