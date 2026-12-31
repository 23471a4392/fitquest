import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';

describe('App Accessibility & ErrorBoundary Integration', () => {
  it('provides accessible skip-to-main-content landmark and main region', () => {
    render(<App />);

    const skipLink = screen.getByRole('link', { name: /Skip to main content/i });
    expect(skipLink.getAttribute('href')).toBe('#main-content');

    const mainRegion = screen.getByRole('main');
    expect(mainRegion.getAttribute('id')).toBe('main-content');
  });
});
