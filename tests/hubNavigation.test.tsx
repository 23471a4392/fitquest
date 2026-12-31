import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';

describe('Hub Navigation Integration', () => {
  it('navigates between Welcome hub and all four performance science screens', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Metabolic Lab/i }));
    expect(screen.getByText(/Metabolic & Biometrics Lab/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Back/i }));

    fireEvent.click(screen.getByRole('button', { name: /Food Explorer/i }));
    expect(screen.getByText(/Nutrition Database Explorer/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Back/i }));

    fireEvent.click(screen.getByRole('button', { name: /Training Planner/i }));
    expect(screen.getByText(/12-Week Adaptive Training Planner/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Back/i }));

    fireEvent.click(screen.getByRole('button', { name: /Meal Planner/i }));
    expect(screen.getByText(/Athletic Kitchen & 7-Day Meal Planner/i)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Back/i }));
  });
});
