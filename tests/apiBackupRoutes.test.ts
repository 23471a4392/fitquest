// @vitest-environment node
import { EventEmitter } from 'node:events';
import { describe, expect, it } from 'vitest';
import { createFitQuestRequestHandler } from '../server/apiServer.mjs';

function invokeHandler(handler, method, url, bodyObj) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.headers = { 'content-type': 'application/json', host: 'localhost:8787' };
    req.socket = { remoteAddress: '127.0.0.1' };
    req.destroy = () => {};

    const headers = {};
    const res = {
      statusCode: 200,
      setHeader(k, v) {
        headers[k.toLowerCase()] = v;
      },
      end(chunk) {
        resolve({
          statusCode: this.statusCode,
          headers,
          body: chunk ? JSON.parse(String(chunk)) : null,
        });
      },
    };

    handler(req, res);
    if (bodyObj !== undefined) {
      req.emit('data', Buffer.from(JSON.stringify(bodyObj)));
    }
    req.emit('end');
  });
}

describe('FitQuest API Metrics & Backup Export/Import Routes', () => {
  it('serves live summary metrics and validates export/import roundtrips', async () => {
    const handler = createFitQuestRequestHandler();

    const summary = await invokeHandler(handler, 'GET', '/api/metrics/summary');
    expect(summary.statusCode).toBe(200);
    expect(summary.body.leaderboardCount).toBeGreaterThanOrEqual(1);
    expect(typeof summary.body.avgLeaderboardScore).toBe('number');

    const exported = await invokeHandler(handler, 'GET', '/api/export');
    expect(exported.statusCode).toBe(200);
    expect(exported.body.version).toBe(1);
    expect(Array.isArray(exported.body.leaderboard)).toBe(true);

    const imported = await invokeHandler(handler, 'POST', '/api/import', {
      leaderboard: [
        {
          id: 'imp_clean_1',
          playerName: 'Maya R.',
          score: 3800,
          bmiImprovement: 1.2,
          healthyChoices: 18,
          junkChoices: 2,
          distanceMeters: 3000,
          rankGrade: 'A',
          levelName: 'Level 3 – Fitness City',
        },
        {
          id: 'imp_cheated_1',
          playerName: 'Cheater',
          score: 249000,
          distanceMeters: 500,
          healthyChoices: 0,
        },
      ],
    });
    expect(imported.statusCode).toBe(200);
    expect(imported.body.importedLeaderboardEntries).toBe(1);
  });
});
