# FitQuest — PWA, Web Worker & Performance Architecture (Batch 7)

This guide documents the offline-first Progressive Web App infrastructure, off-main-thread compute worker layer, and runtime performance primitives shipped in **Batch 7**.

## 1. Progressive Web App (PWA)

| Module | Responsibility |
| :--- | :--- |
| `public/manifest.webmanifest` | Standalone display mode, FitQuest theme (`#84cc16` / `#020617`), icons, categories, and quick-launch shortcuts (`Quick Run`, `Nutrition Log`, `Leaderboard`). |
| `src/pwa/installPrompt.ts` | `PwaInstallManager` captures `beforeinstallprompt`, tracks `appinstalled`, detects standalone display modes, and exposes reactive snapshots. |
| `public/sw.js` | Versioned service worker (`fitquest-v2.1.0`) with static app-shell precaching, network-first API and SPA navigation handling, stale-while-revalidate asset caching, and `SKIP_WAITING` / `CLEAR_RUNTIME_CACHE` message handlers. |
| `src/pwa/serviceWorkerManager.ts` | Safe registration, update-available hooks, runtime cache clearing, and cleanup helpers with graceful fallback when Service Workers are unsupported. |
| `src/pwa/offlineStorage.ts` | `OfflineSyncQueue` backed by `IndexedDbQueueAdapter` (with `MemoryQueueAdapter` fallback for tests/non-IDB runtimes), idempotency-key deduplication, FIFO queue cap, retry ceilings, and per-kind stats. |
| `src/pwa/connectivityMonitor.ts` | Monitors `online`/`offline` events and Network Information API hints (`saveData`, `effectiveType`, `downlinkMbps`, `rttMs`) with debounced reconnect sync callbacks. |

## 2. Web Workers & Off-Thread Compute

| Module | Responsibility |
| :--- | :--- |
| `src/workers/workerProtocol.ts` | Typed RPC request/response contracts (`biometrics`, `pace-std`, `percentile-rank`, `weight-projection`, `batch-metrics`) plus runtime type guard `isWorkerResponse`. |
| `src/workers/workerClient.ts` | `FitQuestWorkerClient` correlates requests by ID, enforces timeouts, surfaces worker errors cleanly, and supports transparent main-thread fallback when workers are unavailable. |
| `src/workers/computeHandlers.ts` | Pure compute dispatcher reusing FitQuest analytics modules (`biometricsCalculator`, `statisticalAnalysis`, `trendPredictor`) for single and batched jobs. |
| `src/workers/computeWorker.ts` | Dedicated Web Worker entrypoint wrapping `handleWorkerRequest`. |

## 3. Runtime Performance Primitives

| Module | Responsibility |
| :--- | :--- |
| `src/perf/lruCache.ts` | Bounded `LruCache` with per-entry TTL, recency refresh, expired-entry pruning, hit/miss/eviction counters, and `memoizeWithLru`. |
| `src/perf/frameBudgetMonitor.ts` | Rolling FPS/p95 frame-time tracker and hysteresis-based adaptive quality governor (`high` / `medium` / `low` presets). |
| `src/perf/objectPool.ts` | Bounded generic `ObjectPool<T>` with prewarming, reset hooks, and allocation/reuse metrics. |
| `src/perf/taskScheduler.ts` | `BudgetedTaskScheduler` executing queued work by priority (`high` / `normal` / `low`) within a per-frame millisecond budget. |

## 4. Verification Suites

- `tests/pwaInstall.test.ts`
- `tests/serviceWorker.test.ts`
- `tests/offlineStorage.test.ts`
- `tests/connectivityMonitor.test.ts`
- `tests/workerClient.test.ts`
- `tests/computeWorker.test.ts`
- `tests/lruCache.test.ts`
- `tests/frameBudgetMonitor.test.ts`
- `tests/perfUtilities.test.ts`
