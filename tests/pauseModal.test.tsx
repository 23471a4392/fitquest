import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PauseModal } from '../src/components/PauseModal';

describe('PauseModal Component', () => {
  it('renders nothing when closed', () => {
    const { container } = render(
      <PauseModal
        isOpen={false}
        soundEnabled
        musicEnabled
        onResume={vi.fn()}
        onRestart={vi.fn()}
        onQuit={vi.fn()}
        onToggleSound={vi.fn()}
        onToggleMusic={vi.fn()}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders controls when open and dispatches resume, restart, quit, and audio toggles', () => {
    const onResume = vi.fn();
    const onRestart = vi.fn();
    const onQuit = vi.fn();
    const onToggleSound = vi.fn();
    const onToggleMusic = vi.fn();

    render(
      <PauseModal
        isOpen
        soundEnabled
        musicEnabled={false}
        onResume={onResume}
        onRestart={onRestart}
        onQuit={onQuit}
        onToggleSound={onToggleSound}
        onToggleMusic={onToggleMusic}
      />
    );

    expect(screen.getByText('Catch Your Breath!')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /resume/i }));
    fireEvent.click(screen.getByRole('button', { name: /restart/i }));
    fireEvent.click(screen.getByRole('button', { name: /quit|home|menu|exit/i }));
    fireEvent.click(screen.getByRole('button', { name: /sfx|sound/i }));
    fireEvent.click(screen.getByRole('button', { name: /music/i }));

    expect(onResume).toHaveBeenCalledTimes(1);
    expect(onRestart).toHaveBeenCalledTimes(1);
    expect(onQuit).toHaveBeenCalledTimes(1);
    expect(onToggleSound).toHaveBeenCalledTimes(1);
    expect(onToggleMusic).toHaveBeenCalledTimes(1);
  });
});
