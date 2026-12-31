import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { NutritionExplorerScreen } from '../src/components/NutritionExplorerScreen';

describe('NutritionExplorerScreen UI', () => {
  it('searches catalog, applies dietary filters, and runs head-to-head comparison', () => {
    render(<NutritionExplorerScreen onBack={vi.fn()} onPlayNow={vi.fn()} />);

    expect(screen.getByText(/Nutrition Database Explorer/i)).toBeTruthy();

    const searchInput = screen.getByLabelText(/Search nutrition catalog/i);
    fireEvent.change(searchInput, { target: { value: 'chicken' } });
    expect(screen.getAllByText(/Chicken/i).length).toBeGreaterThan(0);

    // Filter out non-vegan items
    const veganBtn = screen.getByRole('button', { name: 'Vegan' });
    fireEvent.click(veganBtn);
    expect(screen.getByText(/No nutrition items match your current filters/i)).toBeTruthy();

    // Clear filter & search to compare two items
    fireEvent.click(veganBtn);
    fireEvent.change(searchInput, { target: { value: '' } });

    const compareButtons = screen.getAllByRole('button', { name: /Compare Head-to-Head/i });
    fireEvent.click(compareButtons[0]);
    fireEvent.click(compareButtons[1]);

    expect(screen.getByText(/Head-to-Head Nutrient Comparison \(2\/2 selected\)/i)).toBeTruthy();
    expect(screen.getByText(/Winner:/i)).toBeTruthy();
  });
});
