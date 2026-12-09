// @vitest-environment node
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { installMockLocalStorage } from './mockStorage';
import { FitQuestApiClient } from '../src/api/fitquestClient';
import type { LeaderboardEntry } from '../src/types/game';

const SAMPLE_ENTRY: LeaderboardEntry = {
  id: 'lb_offline_1',
  playerName: 'Alex',
  score: 8400,
  bmiImprovement: 0.9,
  healthyChoices: 18,
  junkChoices: 2,
  distanceMeters: 2000,
  rankGrade: 'A',
  date: '2026-12-09',
  levelName: 'Level 2',
};

describe('FitQuest API Client & Offline Sync Queue', () => {
  beforeAll(() => {
    installMockLocalStorage();
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('queues leaderboard submissions offline when server is unreachable and flushes later', async () => {
    const failingFetch = vi.fn().mockRejectedValue(new Error('ECONNREFUSED'));
    const client = new FitQuestApiClient({ fetchFn: failingFetch as unknown as typeof fetch });

    const submitRes = await client.submitLeaderboardScore(SAMPLE_ENTRY);
    expect(submitRes.synced).toBe(false);
    expect(submitRes.queued).toBe(true);
    expect(client.getOfflineQueueCount()).toBe(1);

    // Server comes back online
    const okFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ item: SAMPLE_ENTRY }),
    });
    const onlineClient = new FitQuestApiClient({ fetchFn: okFetch as unknown as typeof fetch });
    const flushRes = await onlineClient.flushOfflineQueue();

    expect(flushRes.flushed).toBe(1);
    expect(flushRes.remaining).toBe(0);
    expect(onlineClient.getOfflineQueueCount()).toBe(0);
  });

  it('does not queue client validation errors (422 Unprocessable Entity)', async () => {
    const rejectFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 422,
      text: async () => '{"error":"anti-cheat rejected"}',
    });
    const client = new FitQuestApiClient({ fetchFn: rejectFetch as unknown as typeof fetch });

    const res = await client.submitLeaderboardScore(SAMPLE_ENTRY);
    expect(res.synced).toBe(false);
    expect(res.queued).toBe(false);
    expect(client.getOfflineQueueCount()).toBe(0);
  });
});
