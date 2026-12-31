import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRateLimiter, validateAntiCheatLeaderboardSubmission } from './securityMiddleware.mjs';

const MAX_BODY_BYTES = 64 * 1024;
const ALLOWED_GRADES = new Set(['S', 'A', 'B', 'C', 'D']);

function sanitizeText(raw, maxLen = 48) {
  if (typeof raw !== 'string') return '';
  let clean = '';
  for (let i = 0; i < raw.length; i++) {
    const code = raw.charCodeAt(i);
    if (code >= 32 && !(code >= 127 && code <= 159)) {
      clean += raw[i];
    }
  }
  return clean
    .replace(/<[^>]*>?/gm, '')
    .replace(/(?:javascript|data|vbscript)\s*:/gi, '')
    .trim()
    .slice(0, maxLen);
}

function clampNum(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function safeJsonParse(raw) {
  return JSON.parse(raw, (key, value) => {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return undefined;
    }
    return value;
  });
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? safeJsonParse(text) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function setSecurityHeaders(res, origin) {
  if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-FitQuest-Client');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-store');
}

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export function createFitQuestRequestHandler(options = {}) {
  const startedAt = Date.now();
  const dataFilePath = options.dataFilePath || null;

  const store = {
    leaderboard: [
      {
        id: 'lb_1',
        playerName: 'Rahul V.',
        score: 12450,
        bmiImprovement: 2.1,
        healthyChoices: 32,
        junkChoices: 2,
        distanceMeters: 5000,
        rankGrade: 'S',
        date: '2026-08-30',
        levelName: 'Level 4 – Challenge Valley',
      },
      {
        id: 'lb_2',
        playerName: 'Priya S.',
        score: 11920,
        bmiImprovement: 1.8,
        healthyChoices: 28,
        junkChoices: 3,
        distanceMeters: 5000,
        rankGrade: 'A',
        date: '2026-08-31',
        levelName: 'Level 4 – Challenge Valley',
      },
    ],
    runs: [],
    profiles: {},
  };

  if (dataFilePath && fs.existsSync(dataFilePath)) {
    try {
      const disk = safeJsonParse(fs.readFileSync(dataFilePath, 'utf8'));
      if (Array.isArray(disk.leaderboard)) store.leaderboard = disk.leaderboard;
      if (Array.isArray(disk.runs)) store.runs = disk.runs;
      if (disk.profiles && typeof disk.profiles === 'object') store.profiles = disk.profiles;
    } catch {
      // Fallback safely to initial in-memory seed
    }
  }

  function persist() {
    if (!dataFilePath) return;
    try {
      fs.mkdirSync(path.dirname(dataFilePath), { recursive: true });
      fs.writeFileSync(dataFilePath, JSON.stringify(store, null, 2), 'utf8');
    } catch {
      // ignore disk write issues in constrained runtime
    }
  }

  const middleware =
    typeof options.middleware === 'function'
      ? options.middleware
      : createRateLimiter({ windowMs: 60_000, maxRequests: options.maxRequestsPerMinute ?? 180 });

  return async (req, res) => {
    setSecurityHeaders(res, req.headers.origin);

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (middleware) {
      const blocked = middleware(req, res, sendJson);
      if (blocked) return;
    }

    const reqUrl = new URL(req.url || '/', 'http://localhost');
    const pathname = reqUrl.pathname;

    try {
      if (req.method === 'GET' && pathname === '/api/health') {
        return sendJson(res, 200, {
          status: 'ok',
          service: 'fitquest-api',
          version: '2.0.0',
          uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
          counts: {
            leaderboard: store.leaderboard.length,
            runs: store.runs.length,
            profiles: Object.keys(store.profiles).length,
          },
        });
      }

      if (req.method === 'GET' && pathname === '/api/leaderboard') {
        const grade = reqUrl.searchParams.get('grade');
        const limit = clampNum(reqUrl.searchParams.get('limit'), 1, 100, 50);
        let items = [...store.leaderboard];
        if (grade && ALLOWED_GRADES.has(grade.toUpperCase())) {
          items = items.filter((i) => i.rankGrade === grade.toUpperCase());
        }
        items.sort((a, b) => b.score - a.score);
        return sendJson(res, 200, { items: items.slice(0, limit) });
      }

      if (req.method === 'POST' && pathname === '/api/leaderboard') {
        const body = await readBody(req);
        const playerName = sanitizeText(body.playerName, 24);
        if (!playerName) {
          return sendJson(res, 400, { error: 'playerName is required' });
        }
        const entry = {
          id: sanitizeText(body.id, 48) || `lb_${Date.now()}`,
          playerName,
          score: Math.round(clampNum(body.score, 0, 250000, 0)),
          bmiImprovement: Math.round(clampNum(body.bmiImprovement, -15, 15, 0) * 10) / 10,
          healthyChoices: Math.round(clampNum(body.healthyChoices, 0, 5000, 0)),
          junkChoices: Math.round(clampNum(body.junkChoices, 0, 5000, 0)),
          distanceMeters: Math.round(clampNum(body.distanceMeters, 0, 100000, 0)),
          rankGrade: ALLOWED_GRADES.has(body.rankGrade) ? body.rankGrade : 'C',
          date: sanitizeText(body.date, 20) || new Date().toISOString().slice(0, 10),
          levelName: sanitizeText(body.levelName, 48) || 'Custom Run',
        };
        const antiCheat = validateAntiCheatLeaderboardSubmission(entry);
        if (!antiCheat.valid) {
          return sendJson(res, 422, { error: antiCheat.reason });
        }
        if (!store.leaderboard.some((i) => i.id === entry.id)) {
          store.leaderboard.push(entry);
          store.leaderboard.sort((a, b) => b.score - a.score);
          store.leaderboard = store.leaderboard.slice(0, 100);
          persist();
        }
        return sendJson(res, 201, { item: entry });
      }

      if (req.method === 'GET' && pathname === '/api/runs') {
        const limit = clampNum(reqUrl.searchParams.get('limit'), 1, 100, 25);
        return sendJson(res, 200, { items: store.runs.slice(0, limit) });
      }

      if (req.method === 'POST' && pathname === '/api/runs') {
        const body = await readBody(req);
        const playerName = sanitizeText(body.playerName, 24);
        if (!playerName) {
          return sendJson(res, 400, { error: 'playerName is required' });
        }
        const run = {
          id: sanitizeText(body.id, 48) || `run_${Date.now()}`,
          playerName,
          levelName: sanitizeText(body.levelName, 48) || 'Level 1',
          finalScore: Math.round(clampNum(body.finalScore, 0, 250000, 0)),
          distanceMeters: Math.round(clampNum(body.distanceMeters, 0, 100000, 0)),
          healthyFoodsCollected: Math.round(clampNum(body.healthyFoodsCollected, 0, 5000, 0)),
          junkFoodsCollected: Math.round(clampNum(body.junkFoodsCollected, 0, 5000, 0)),
          goalCompleted: Boolean(body.goalCompleted),
          recordedAt: new Date().toISOString(),
        };
        store.runs.unshift(run);
        store.runs = store.runs.slice(0, 200);
        persist();
        return sendJson(res, 201, { item: run });
      }

      if (pathname.startsWith('/api/profiles/')) {
        const profileId = sanitizeText(pathname.slice('/api/profiles/'.length), 48);
        if (!/^[a-zA-Z0-9_-]{2,48}$/.test(profileId)) {
          return sendJson(res, 400, { error: 'Invalid profile id' });
        }

        if (req.method === 'GET') {
          const found = store.profiles[profileId];
          if (!found) return sendJson(res, 404, { error: 'Profile not found' });
          return sendJson(res, 200, { profile: found });
        }

        if (req.method === 'PUT') {
          const body = await readBody(req);
          const name = sanitizeText(body.name, 24);
          if (!name) return sendJson(res, 400, { error: 'name is required' });
          const cleanProfile = {
            id: profileId,
            name,
            age: Math.round(clampNum(body.age, 8, 110, 25)),
            heightCm: Math.round(clampNum(body.heightCm, 90, 250, 170) * 10) / 10,
            currentWeightKg: Math.round(clampNum(body.currentWeightKg, 30, 300, 75) * 10) / 10,
            targetWeightKg: Math.round(clampNum(body.targetWeightKg, 30, 300, 70) * 10) / 10,
            updatedAt: new Date().toISOString(),
          };
          store.profiles[profileId] = cleanProfile;
          persist();
          return sendJson(res, 200, { profile: cleanProfile });
        }
      }

      if (req.method === 'GET' && pathname === '/api/metrics/summary') {
        const scores = store.leaderboard.map((e) => Number(e.score) || 0);
        const totalRuns = store.runs.length;
        const avgLeaderboardScore =
          scores.length > 0 ? Math.round(scores.reduce((acc, s) => acc + s, 0) / scores.length) : 0;
        const totalRunDistanceMeters = store.runs.reduce(
          (acc, r) => acc + (Number(r.distanceMeters) || 0),
          0
        );
        return sendJson(res, 200, {
          leaderboardCount: store.leaderboard.length,
          topScore: scores.length > 0 ? Math.max(...scores) : 0,
          avgLeaderboardScore,
          totalRuns,
          totalRunDistanceMeters,
          profileCount: Object.keys(store.profiles).length,
          uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
        });
      }

      if (req.method === 'GET' && pathname === '/api/export') {
        return sendJson(res, 200, {
          version: 1,
          exportedAt: new Date().toISOString(),
          leaderboard: store.leaderboard,
          runs: store.runs,
          profiles: store.profiles,
        });
      }

      if (req.method === 'POST' && pathname === '/api/import') {
        const body = await readBody(req);
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          return sendJson(res, 400, { error: 'Invalid backup envelope' });
        }
        let importedEntries = 0;
        if (Array.isArray(body.leaderboard)) {
          for (const rawEntry of body.leaderboard.slice(0, 100)) {
            if (!rawEntry || typeof rawEntry !== 'object') continue;
            const candidate = {
              id: sanitizeText(rawEntry.id, 48) || `imp_${Date.now()}_${importedEntries}`,
              playerName: sanitizeText(rawEntry.playerName, 24),
              score: Math.round(clampNum(rawEntry.score, 0, 250000, 0)),
              bmiImprovement: Math.round(clampNum(rawEntry.bmiImprovement, -15, 25, 0) * 10) / 10,
              healthyChoices: Math.round(clampNum(rawEntry.healthyChoices, 0, 5000, 0)),
              junkChoices: Math.round(clampNum(rawEntry.junkChoices, 0, 5000, 0)),
              distanceMeters: Math.round(clampNum(rawEntry.distanceMeters, 0, 100000, 0)),
              rankGrade: ALLOWED_GRADES.has(rawEntry.rankGrade) ? rawEntry.rankGrade : 'C',
              date: sanitizeText(rawEntry.date, 20) || new Date().toISOString().slice(0, 10),
              levelName: sanitizeText(rawEntry.levelName, 48) || 'Imported Run',
            };
            const check = validateAntiCheatLeaderboardSubmission(candidate);
            if (check.valid && candidate.playerName && !store.leaderboard.some((i) => i.id === candidate.id)) {
              store.leaderboard.push(candidate);
              importedEntries++;
            }
          }
          store.leaderboard.sort((a, b) => b.score - a.score);
          store.leaderboard = store.leaderboard.slice(0, 100);
          persist();
        }
        return sendJson(res, 200, {
          importedLeaderboardEntries: importedEntries,
          leaderboardTotal: store.leaderboard.length,
        });
      }

      return sendJson(res, 404, { error: 'Not Found' });
    } catch (err) {
      const status = err && typeof err === 'object' && 'statusCode' in err ? err.statusCode : 500;
      return sendJson(res, status, { error: status === 500 ? 'Internal Server Error' : err.message });
    }
  };
}

export function createFitQuestServer(options = {}) {
  return http.createServer(createFitQuestRequestHandler(options));
}
