import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LeaderboardScreen } from '../src/components/LeaderboardScreen';
import { FitQuestApiClient } from '../src/api/fitquestClient';
import { INITIAL_LEADERBOARD } from '../src/data/gameConstants';

describe('LeaderboardScreen Offline Sync UI', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('displays queued offline submissions count and attempts flush on Sync click', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
    const client = new FitQuestApiClient();
    client.enqueueSync('/api/leaderboard', {
      id: 'q_1',
      playerName: 'Maya',
      score: 6400,
    });

    render(
      <LeaderboardScreen
        entries={INITIAL_LEADERBOARD}
        onBack={() => {}}
        onPlayNow={() => {}}
      />
    );

    const syncBtn = screen.getByRole('button', { name: /Sync \(1\)/i });
    expect(syncBtn).toBeTruthy();

    fireEvent.click(syncBtn);
    await waitFor(() => {
      expect(screen.getByText(/API offline|Synced|All scores/i)).toBeTruthy();
    });
  });
});
