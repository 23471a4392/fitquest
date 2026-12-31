import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  applyServiceWorkerUpdate,
  clearServiceWorkerRuntimeCache,
  isServiceWorkerSupported,
  registerServiceWorker,
  unregisterAllServiceWorkers,
} from '../src/pwa/serviceWorkerManager';

describe('Service Worker & Cache Lifecycle Manager', () => {
  const originalServiceWorker = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');

  afterEach(() => {
    if (originalServiceWorker) {
      Object.defineProperty(navigator, 'serviceWorker', originalServiceWorker);
    } else {
      Reflect.deleteProperty(navigator as unknown as Record<string, unknown>, 'serviceWorker');
    }
    vi.restoreAllMocks();
  });

  it('ships a versioned public/sw.js with install, activate, fetch, and message handlers', () => {
    const swContent = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf-8');
    expect(swContent).toContain("addEventListener('install'");
    expect(swContent).toContain("addEventListener('activate'");
    expect(swContent).toContain("addEventListener('fetch'");
    expect(swContent).toContain("addEventListener('message'");
    expect(swContent).toContain('SKIP_WAITING');
    expect(swContent).toContain('CLEAR_RUNTIME_CACHE');
  });

  it('reports unsupported cleanly when navigator.serviceWorker is missing', async () => {
    Object.defineProperty(navigator, 'serviceWorker', { value: undefined, configurable: true });
    expect(isServiceWorkerSupported()).toBe(false);
    const result = await registerServiceWorker();
    expect(result.state.status).toBe('unsupported');
    expect(result.registration).toBeNull();
    expect(await unregisterAllServiceWorkers()).toBe(0);
  });

  it('registers /sw.js and reports update-available when a waiting worker exists', async () => {
    const postMessage = vi.fn();
    const fakeRegistration = {
      scope: '/',
      waiting: { postMessage },
      active: { postMessage },
      installing: null,
      addEventListener: vi.fn(),
      unregister: vi.fn().mockResolvedValue(true),
    } as unknown as ServiceWorkerRegistration;

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        register: vi.fn().mockResolvedValue(fakeRegistration),
        getRegistrations: vi.fn().mockResolvedValue([fakeRegistration]),
        controller: null,
      },
    });

    const onUpdateAvailable = vi.fn();
    const res = await registerServiceWorker({ onUpdateAvailable });
    expect(res.state.status).toBe('update-available');
    expect(onUpdateAvailable).toHaveBeenCalledWith(fakeRegistration);
    expect(applyServiceWorkerUpdate(fakeRegistration)).toBe(true);
    expect(postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' });

    expect(await clearServiceWorkerRuntimeCache(fakeRegistration)).toBe(true);
    expect(postMessage).toHaveBeenCalledWith({ type: 'CLEAR_RUNTIME_CACHE' });

    expect(await unregisterAllServiceWorkers()).toBe(1);
  });

  it('handles registration failure gracefully without throwing', async () => {
    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        register: vi.fn().mockRejectedValue(new Error('SSL required')),
      },
    });

    const res = await registerServiceWorker();
    expect(res.state.status).toBe('error');
    expect(res.state.errorMessage).toBe('SSL required');
    expect(res.registration).toBeNull();
  });
});
