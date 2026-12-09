// @vitest-environment node
import { EventEmitter } from 'node:events';
import { describe, expect, it } from 'vitest';
import { createFitQuestRequestHandler } from '../server/apiServer.mjs';
import { validateAntiCheatLeaderboardSubmission } from '../server/securityMiddleware.mjs';

async function callApi(
  handler: ReturnType<typeof createFitQuestRequestHandler>,
  method: string,
  url: string,
  body?: unknown
) {
  const req = new EventEmitter() as EventEmitter & {
    method: string;
    url: string;
    headers: Record<string, string>;
    socket: { remoteAddress: string };
    destroy: () => void;
  };
  req.method = method;
  req.url = url;
  req.headers = { origin: 'http://localhost:5173' };
  req.socket = { remoteAddress: '10.0.0.42' };
  req.destroy = () => {};

  const headers: Record<string, string> = {};
  let raw = '';
  const res = {
    statusCode: 200,
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = String(v);
    },
    end(chunk?: string) {
      if (chunk) raw += chunk;
    },
  };

  const p = handler(req, res);
  if (body !== undefined) req.emit('data', Buffer.from(JSON.stringify(body), 'utf8'));
  req.emit('end');
  await p;
  return { statusCode: res.statusCode, headers, body: raw ? JSON.parse(raw) : null };
}

describe('API Rate Limiting & Anti-Cheat Security Middleware', () => {
  it('enforces per-IP request limits and returns 429 with Retry-After header', async () => {
    const handler = createFitQuestRequestHandler({ maxRequestsPerMinute: 3 });

    expect((await callApi(handler, 'GET', '/api/health')).statusCode).toBe(200);
    expect((await callApi(handler, 'GET', '/api/health')).statusCode).toBe(200);
    const third = await callApi(handler, 'GET', '/api/health');
    expect(third.statusCode).toBe(200);
    expect(third.headers['x-ratelimit-remaining']).toBe('0');

    const fourth = await callApi(handler, 'GET', '/api/health');
    expect(fourth.statusCode).toBe(429);
    expect(fourth.headers['retry-after']).toBeDefined();
  });

  it('rejects physically impossible cheated leaderboard submissions with 422', async () => {
    const handler = createFitQuestRequestHandler();
    const res = await callApi(handler, 'POST', '/api/leaderboard', {
      id: 'cheat_1',
      playerName: 'Cheater',
      score: 250000,
      distanceMeters: 500,
      healthyChoices: 2,
      rankGrade: 'S',
    });
    expect(res.statusCode).toBe(422);
    expect((res.body as { error: string }).error).toContain('exceeds plausible');
  });

  it('validates realistic high-performing leaderboard runs cleanly', () => {
    expect(
      validateAntiCheatLeaderboardSubmission({
        score: 14500,
        distanceMeters: 5000,
        healthyChoices: 45,
      }).valid
    ).toBe(true);
  });
});
