# FitQuest Testing Strategy

## Test Runner & Configuration

- **Framework:** Vitest v5 (`vitest.config.ts`) + Testing Library (`@testing-library/react`, `@testing-library/jest-dom`) + v8 coverage (`@vitest/coverage-v8`).
- **Commands:**
  - `npm test` — full suite run (`vitest run`)
  - `npm run test:watch` — interactive watch mode
  - `npm run test:coverage` — V8 coverage report (`text`, `json`, `html`)
  - `npx tsc --noEmit -p tsconfig.app.json` — strict TypeScript check (`verbatimModuleSyntax`, `noUnusedLocals`, `erasableSyntaxOnly`)

## Layer Coverage

- **Simulation & Engine:** Edge-case clamping, division-by-zero guards, camera spring, particle pool bounds, obstacle patterns.
- **Database, Recipes & Coaching:** Full-text search index, timing filters, fuzzy matching, micronutrients, allergens, glycemic/electrolyte planning.
- **Security & API:** PBKDF2 hashing, lockout policy, sanitizer, schema validation, rate limiting, anti-cheat bounds, offline retry queue.
- **PWA, Workers & Performance:** Manifest validation, Service Worker lifecycle, IndexedDB/memory queue, connectivity debounce, RPC timeouts, LRU eviction, quality governor.
- **Accessibility & UI:** WCAG AA contrast checks for theme tokens, ARIA live regions, focus traps, keyboard conflicts, ErrorBoundary recovery, EN/TE/HI parity.
