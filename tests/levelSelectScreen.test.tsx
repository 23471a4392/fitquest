import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LevelSelectScreen } from '../src/components/LevelSelectScreen';
import { GAME_LEVELS } from '../src/data/gameConstants';

describe('LevelSelectScreen Component', () => {
  it('displays unlocked and locked courses and dispatches selection', () => {
    const onSelectAndPlay = vi.fn();
    const onBack = vi.fn();

    render(
      <LevelSelectScreen
        unlockedLevels={[GAME_LEVELS[0].id]}
        selectedLevel={GAME_LEVELS[0]}
        onSelectAndPlay={onSelectAndPlay}
        onBack={onBack}
      />
    );

    expect(screen.getByText('Select Course')).toBeTruthy();
    expect(screen.getByText(GAME_LEVELS[0].name)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /^back$/i }));
    expect(onBack).toHaveBeenCalledTimes(1);

    const playButtons = screen.getAllByRole('button', { name: /play|run|start|selected/i });
    fireEvent.click(playButtons[0]);
    expect(onSelectAndPlay).toHaveBeenCalledWith(GAME_LEVELS[0]);
  });
});
