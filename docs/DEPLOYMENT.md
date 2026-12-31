# FitQuest Deployment & Operations Runbook

## Local Development

```bash
npm ci
npm run dev       # Frontend dev server (Vite)
npm run api       # Local REST API server (server/index.mjs)
```

## Production Build & Verification

```bash
npx tsc --noEmit -p tsconfig.app.json
npm test
npm run build
npm run preview
```

## Container Deployment

The repository includes a multi-stage `Dockerfile`, hardened `nginx.conf` with security headers, `docker-compose.yml`, and `Makefile`:

```bash
docker compose up --build -d
```

## PWA Operational Notes

- Serve over **HTTPS** in production (or `http://localhost` in development) so Service Worker registration (`/sw.js`) and Web App Manifest install prompts activate.
- Bump `CACHE_VERSION` inside `public/sw.js` whenever precached shell assets change to purge stale caches on `activate`.
