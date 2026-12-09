/**
 * Rate-Limiting & Anti-Cheat Security Middleware for FitQuest HTTP API.
 */

export function createRateLimiter(options = {}) {
  const windowMs = options.windowMs ?? 60_000;
  const maxRequests = options.maxRequests ?? 120;
  const buckets = new Map();

  return function rateLimitMiddleware(req, res, sendJson) {
    const now = typeof options.nowFn === 'function' ? options.nowFn() : Date.now();
    const clientIp = req.socket?.remoteAddress || 'unknown';

    let entry = buckets.get(clientIp);
    if (!entry || now - entry.windowStart >= windowMs) {
      entry = { windowStart: now, count: 0 };
    }
    entry.count += 1;
    buckets.set(clientIp, entry);

    // Periodic bound cleanup to avoid unbounded memory growth
    if (buckets.size > 2000) {
      for (const [k, v] of buckets.entries()) {
        if (now - v.windowStart >= windowMs) buckets.delete(k);
      }
    }

    const remaining = Math.max(0, maxRequests - entry.count);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (entry.count > maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.windowStart + windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      sendJson(res, 429, { error: 'Rate limit exceeded. Slow down and retry later.', retryAfterSec });
      return true;
    }

    return false;
  };
}

/**
 * Validates submitted leaderboard scores against deterministic gameplay bounds
 * so impossible fabricated scores are rejected.
 */
export function validateAntiCheatLeaderboardSubmission(entry) {
  const distanceMeters = Number(entry.distanceMeters ?? 0);
  const healthyChoices = Number(entry.healthyChoices ?? 0);
  const score = Number(entry.score ?? 0);

  if (!Number.isFinite(score) || score < 0) {
    return { valid: false, reason: 'Score must be a non-negative finite number.' };
  }
  if (distanceMeters <= 0 && score > 2500) {
    return { valid: false, reason: 'Score violates distance integrity bounds.' };
  }

  // Maximum theoretical score envelope: base + goal + distance scaling + combo-boosted pickups
  const theoreticalMax =
    4000 +
    Math.round(Math.max(0, distanceMeters) * 2.0) +
    Math.max(0, healthyChoices) * 250;

  if (score > theoreticalMax) {
    return {
      valid: false,
      reason: `Score (${score}) exceeds plausible gameplay ceiling (${theoreticalMax}).`,
    };
  }

  return { valid: true };
}
