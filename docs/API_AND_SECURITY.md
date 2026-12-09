# FitQuest API, Authentication & Security Architecture

## 1. Local HTTP REST API (`server/apiServer.mjs`)

Launch locally with:
```bash
npm run api
# Listens on http://127.0.0.1:8787
```

### Endpoints

| Method | Path | Description | Guards |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Service status, uptime, and store counts | Security headers, rate limit |
| `GET` | `/api/leaderboard` | Ranked scores with optional `?grade=S\|A\|B\|C\|D&limit=50` | Clamped query parameters |
| `POST` | `/api/leaderboard` | Submit run score to leaderboard | 64 KB cap, XSS sanitizer, anti-cheat ceiling (`422`) |
| `GET` | `/api/runs` | Fetch recent completed run logs | Limit clamped `1..100` |
| `POST` | `/api/runs` | Record completed run telemetry | XSS sanitizer, numeric bounds |
| `GET` / `PUT` | `/api/profiles/:id` | Read or sync athlete profile snapshot | Slug allowlist regex, bounds clamping |

### Middleware & Controls (`server/securityMiddleware.mjs`)
- **Per-IP Rate Limiting:** Fixed-window bucket limiter (`X-RateLimit-Limit`, `X-RateLimit-Remaining`, `Retry-After` on HTTP `429`).
- **Anti-Cheat Envelope:** Verifies submitted leaderboard score against plausible maximum score from `distanceMeters` and `healthyChoices`.
- **Prototype Pollution Defense:** `safeJsonParse` strips `__proto__`, `constructor`, and `prototype`.
- **Headers:** `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`, and localhost-only CORS allowlist.

## 2. Authentication & Profile Vault (`src/security/authCrypto.ts`, `src/auth/profileSessionManager.ts`)
- Optional profile passcodes are derived using **WebCrypto PBKDF2-HMAC-SHA256** (`100,000` iterations, random 16-byte salt per credential).
- Verification compares digests in constant time (`constantTimeEqual`).
- 5 consecutive incorrect PIN attempts trigger a 2-minute profile lockout.
- Sessions issue 256-bit cryptographically random tokens (`crypto.getRandomValues`) with 24-hour expiration.

## 3. Client Storage Integrity (`src/security/storageValidators.ts`, `src/utils/storage.ts`)
- All reads from `localStorage` pass through prototype-safe JSON parsing and strict schema sanitization.
- Custom leaderboard entries are signed with a canonical two-pass FNV-1a integrity digest; tampered entries fail validation on reload.
- CSV exports neutralize spreadsheet formula prefixes (`=`, `+`, `-`, `@`) via `sanitizeCsvCell`.
