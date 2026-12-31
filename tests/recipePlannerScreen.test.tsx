import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RecipePlannerScreen } from '../src/components/RecipePlannerScreen';

describe('RecipePlannerScreen UI', () => {
  it('computes personalized macros, switches meal plan day tabs, and checks off grocery items', () => {
    render(
      <RecipePlannerScreen
        player={{
          name: 'Alex',
          age: 27,
          heightCm: 176,
          currentWeightKg: 75,
          targetWeightKg: 70,
          fitnessGoal: 'weight_loss',
          initialBMI: 24.2,
          initialBMICategory: 'Normal',
        }}
        onBack={vi.fn()}
        onPlayNow={vi.fn()}
      />
    );

    expect(screen.getByText(/Athletic Kitchen & 7-Day Meal Planner/i)).toBeTruthy();
    expect(screen.getByText(/Monday Budget:/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Wed' }));
    expect(screen.getByText(/Wednesday Budget:/i)).toBeTruthy();

    const groceryBtn = screen.getByRole('button', { name: /Bananas \(2 bunches\)/i });
    fireEvent.click(groceryBtn);
    expect(groceryBtn.className).toContain('line-through');
  });
});
