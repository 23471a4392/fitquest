import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LeaderboardScreen } from '../src/components/LeaderboardScreen';
import { INITIAL_LEADERBOARD } from '../src/data/gameConstants';
import * as downloadUtil from '../src/utils/download';

describe('LeaderboardScreen Export & Filtering UI', () => {
  it('filters entries by rank grade and triggers CSV and JSON downloads', () => {
    const spy = vi.spyOn(downloadUtil, 'triggerTextDownload').mockReturnValue(true);

    render(
      <LeaderboardScreen
        entries={INITIAL_LEADERBOARD}
        onBack={vi.fn()}
        onPlayNow={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'CSV' }));
    expect(spy).toHaveBeenCalledWith(
      'fitquest-leaderboard.csv',
      expect.stringContaining('Rank,Player,Score'),
      'text/csv;charset=utf-8'
    );

    fireEvent.click(screen.getByRole('button', { name: 'JSON' }));
    expect(spy).toHaveBeenCalledWith(
      'fitquest-backup.json',
      expect.stringContaining('"fitquestVersion": "2.0.0"'),
      'application/json;charset=utf-8'
    );

    spy.mockRestore();
  });
});
