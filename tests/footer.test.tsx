import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Footer } from '../src/components/Footer';

describe('Footer Component', () => {
  it('displays educational fitness disclaimer and invokes navigation callbacks', () => {
    const onOpenAbout = vi.fn();
    const onOpenHowToPlay = vi.fn();
    const onOpenSettings = vi.fn();

    render(
      <Footer
        onOpenAbout={onOpenAbout}
        onOpenHowToPlay={onOpenHowToPlay}
        onOpenSettings={onOpenSettings}
      />
    );

    expect(screen.getByText(/Disclaimer:/i)).toBeTruthy();
    expect(screen.getByText(/educational fitness entertainment/i)).toBeTruthy();

    fireEvent.click(screen.getAllByRole('button', { name: /learn more|about/i })[0]);
    expect(onOpenAbout).toHaveBeenCalledTimes(1);
  });
});
