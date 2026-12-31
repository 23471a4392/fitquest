# FitQuest System Architecture

## High-Level Layers

1. **Presentation (`src/components/`)** — Screens for Welcome, Player Setup, Level Select, Game Canvas, TopHUD, Result Summary, Leaderboard, Statistics, Nutrition Explorer, Training Planner, Recipe Planner, Metabolic Lab, Settings, Achievements, Daily Challenges, and `ErrorBoundary`.
2. **Engine & Simulation (`src/engine/`, `src/simulation/`)** — Physics, camera spring dynamics, obstacle patterns, bounded particle emitter pool, weather effects, combo system, energy expenditure, glycogen kinetics, hydration dynamics, lactate threshold, VO2max, and thermoregulation.
3. **Domain Intelligence (`src/database/`, `src/coaching/`, `src/training/`, `src/recipes/`, `src/analytics/`)** — Indexed sports nutrition catalog, glycemic & electrolyte planners, AI athletic coach, training periodization, meal composition, and trend analytics.
4. **Platform, Security & Resilience (`src/security/`, `src/auth/`, `src/api/`, `src/pwa/`, `src/workers/`, `src/perf/`, `src/a11y/`, `src/i18n/`)** — WebCrypto PBKDF2 auth, sanitization & runtime validators, offline sync queue, Service Worker, Web Worker compute dispatcher, LRU cache, frame-budget quality governor, WCAG utilities, and EN/TE/HI localization.
5. **Local REST API (`server/`)** — Zero-dependency Node HTTP server with sliding-window rate limiting and anti-cheat score verification.
