# FitQuest – Eat Smart, Run Strong

An interactive gamified fitness & nutrition web application built with **React 19, TypeScript, Vite, Tailwind CSS**, and an optional zero-dependency Node.js local API server.

## Quick Start

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

### Run Optional Local Persistence API
```bash
npm run api
```

### Build for Production
```bash
npm run build
```

### Run Unit & Integration Tests
```bash
npm test
```

## Architecture & Modules

- **Core Game & HUD (`src/components/`, `src/engine/`, `src/utils/`)**: 3-lane 2.5D perspective runner with procedural track curvature/elevation (`trackGenerator.ts`), `ParticleEmitter`, camera spring dynamics, weather palettes, combo multipliers, algorithmic Web Audio synth chords, pause-accurate telemetry HUD, and mobile touch/drawer controls.
- **Performance Science Hub (`src/components/MetabolicLabScreen.tsx`, `NutritionExplorerScreen.tsx`, `TrainingPlannerScreen.tsx`, `RecipePlannerScreen.tsx`)**: Lazy-loaded interactive screens for VO2Max/BMR/substrate oxidation analysis, fuzzy nutrition search with allergen filtering & head-to-head comparison, Jack Daniels pacing, Karvonen HR zones, ACWR injury guardrails, 12-week plans, and 7-day meal/grocery planners.
- **Security & Auth (`src/security/`, `src/auth/`, `server/`)**: PBKDF2-SHA256 passcode vault, FNV-1a signed leaderboard integrity verification, prototype-pollution-safe JSON parsing, CSV formula-injection defense, rate limiting, and anti-cheat REST API routes (`/api/health`, `/api/leaderboard`, `/api/runs`, `/api/profiles/:id`, `/api/metrics/summary`, `/api/export`, `/api/import`).
- **PWA, Accessibility & Workers (`src/pwa/`, `src/a11y/`, `src/workers/`, `docs/`)**: Service worker offline caching, install prompt handling, ErrorBoundary recovery, skip-to-main-content landmark, WCAG contrast/live announcements, and emerald/lime/amber palette enforcement.

> **Educational Screening Notice:** BMI is a general screening measure and does not directly measure body fat or overall health. FitQuest is intended for entertainment and educational purposes and is not medical advice.
