// @vitest-environment node
import { EventEmitter } from 'node:events';
import { describe, expect, it } from 'vitest';
import { createFitQuestRequestHandler } from '../server/apiServer.mjs';

interface MockResponse {
  statusCode: number;
  headers: Record<string, string>;
  body: unknown;
}

async function invokeHandler(
  handler: ReturnType<typeof createFitQuestRequestHandler>,
  method: string,
  url: string,
  jsonBody?: unknown
): Promise<MockResponse> {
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
  req.socket = { remoteAddress: '127.0.0.1' };
  req.destroy = () => {};

  const headers: Record<string, string> = {};
  let rawEnd = '';
  const res = {
    statusCode: 200,
    setHeader(k: string, v: string) {
      headers[k.toLowerCase()] = String(v);
    },
    end(chunk?: string) {
      if (chunk) rawEnd += chunk;
    },
  };

  const promise = handler(req, res);
  if (jsonBody !== undefined) {
    req.emit('data', Buffer.from(JSON.stringify(jsonBody), 'utf8'));
  }
  req.emit('end');
  await promise;

  return {
    statusCode: res.statusCode,
    headers,
    body: rawEnd ? JSON.parse(rawEnd) : null,
  };
}

describe('FitQuest Local HTTP REST API Handler', () => {
  it('serves /api/health with status ok and security headers', async () => {
    const handler = createFitQuestRequestHandler();
    const res = await invokeHandler(handler, 'GET', '/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect((res.body as { status: string }).status).toBe('ok');
  });

  it('accepts sanitized leaderboard entries and retrieves sorted results', async () => {
    const handler = createFitQuestRequestHandler();
    const postRes = await invokeHandler(handler, 'POST', '/api/leaderboard', {
      id: 'api_test_1',
      playerName: '<b>Alex</b>Pro',
      score: 15000,
      healthyChoices: 36,
      distanceMeters: 5000,
      rankGrade: 'S',
    });
    expect(postRes.statusCode).toBe(201);
    expect((postRes.body as { item: { playerName: string } }).item.playerName).toBe('AlexPro');

    const getRes = await invokeHandler(handler, 'GET', '/api/leaderboard?grade=S');
    const items = (getRes.body as { items: Array<{ id: string }> }).items;
    expect(items[0].id).toBe('api_test_1');
  });

  it('persists and reads profiles and rejects invalid profile slugs', async () => {
    const handler = createFitQuestRequestHandler();
    const badRes = await invokeHandler(handler, 'GET', '/api/profiles/!invalid');
    expect(badRes.statusCode).toBe(400);

    const putRes = await invokeHandler(handler, 'PUT', '/api/profiles/runner_alex', {
      name: 'Alex',
      age: 28,
      heightCm: 176,
      currentWeightKg: 74,
      targetWeightKg: 70,
    });
    expect(putRes.statusCode).toBe(200);

    const getRes = await invokeHandler(handler, 'GET', '/api/profiles/runner_alex');
    expect(getRes.statusCode).toBe(200);
    expect((getRes.body as { profile: { name: string } }).profile.name).toBe('Alex');
  });
});
