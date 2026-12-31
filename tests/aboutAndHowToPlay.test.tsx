import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AboutScreen } from '../src/components/AboutScreen';
import { HowToPlayScreen } from '../src/components/HowToPlayScreen';

describe('AboutScreen & HowToPlayScreen', () => {
  it('renders AboutScreen medical disclaimer and fires Back / Play callbacks', () => {
    const onBack = vi.fn();
    const onPlayNow = vi.fn();
    render(<AboutScreen onBack={onBack} onPlayNow={onPlayNow} />);

    expect(screen.getByText('About FitQuest')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    fireEvent.click(screen.getByRole('button', { name: /play game/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onPlayNow).toHaveBeenCalledTimes(1);
  });

  it('renders HowToPlayScreen athletic manual and fires Back / Play callbacks', () => {
    const onBack = vi.fn();
    const onPlayNow = vi.fn();
    render(<HowToPlayScreen onBack={onBack} onPlayNow={onPlayNow} />);

    expect(screen.getByText('How to Play')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    fireEvent.click(screen.getByRole('button', { name: /play game/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onPlayNow).toHaveBeenCalledTimes(1);
  });
});
