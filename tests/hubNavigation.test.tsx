import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';

describe('Hub Navigation Integration', () => {
  it('navigates between Welcome hub and all four performance science screens', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Metabolic Lab/i }));
    expect(await screen.findByText(/Metabolic & Biometrics Lab/i, {}, { timeout: 15000 })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Back/i }));

    fireEvent.click(screen.getByRole('button', { name: /Food Explorer/i }));
    expect(await screen.findByText(/Nutrition Database Explorer/i, {}, { timeout: 15000 })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Back/i }));

    fireEvent.click(screen.getByRole('button', { name: /Training Planner/i }));
    expect(await screen.findByText(/12-Week Adaptive Training Planner/i, {}, { timeout: 15000 })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Back/i }));

    fireEvent.click(screen.getByRole('button', { name: /Meal Planner/i }));
    expect(await screen.findByText(/Athletic Kitchen & 7-Day Meal Planner/i, {}, { timeout: 15000 })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^Back/i }));
  }, 35000);
});
