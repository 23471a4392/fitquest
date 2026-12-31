export type ServiceWorkerStatus =
  | 'unsupported'
  | 'unregistered'
  | 'registering'
  | 'registered'
  | 'update-available'
  | 'error';

export interface ServiceWorkerState {
  status: ServiceWorkerStatus;
  scope: string | null;
  errorMessage: string | null;
}

export interface RegisterServiceWorkerOptions {
  swUrl?: string;
  scope?: string;
  onUpdateAvailable?: (registration: ServiceWorkerRegistration) => void;
  onOfflineReady?: (registration: ServiceWorkerRegistration) => void;
}

export function isServiceWorkerSupported(
  nav: Navigator | undefined = typeof navigator !== 'undefined' ? navigator : undefined
): boolean {
  return Boolean(nav && 'serviceWorker' in nav && nav.serviceWorker);
}

export async function registerServiceWorker(
  options: RegisterServiceWorkerOptions = {}
): Promise<{ state: ServiceWorkerState; registration: ServiceWorkerRegistration | null }> {
  if (!isServiceWorkerSupported()) {
    return {
      state: { status: 'unsupported', scope: null, errorMessage: null },
      registration: null,
    };
  }

  const swUrl = options.swUrl ?? '/sw.js';

  try {
    const registration = await navigator.serviceWorker.register(swUrl, {
      scope: options.scope ?? '/',
    });

    if (registration.waiting) {
      options.onUpdateAvailable?.(registration);
      return {
        state: { status: 'update-available', scope: registration.scope, errorMessage: null },
        registration,
      };
    }

    registration.addEventListener('updatefound', () => {
      const installing = registration.installing;
      if (!installing) return;
      installing.addEventListener('statechange', () => {
        if (installing.state === 'installed') {
          if (navigator.serviceWorker.controller) {
            options.onUpdateAvailable?.(registration);
          } else {
            options.onOfflineReady?.(registration);
          }
        }
      });
    });

    return {
      state: { status: 'registered', scope: registration.scope, errorMessage: null },
      registration,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Service worker registration failed';
    return {
      state: { status: 'error', scope: null, errorMessage: message },
      registration: null,
    };
  }
}

export function applyServiceWorkerUpdate(registration: ServiceWorkerRegistration | null): boolean {
  if (!registration || !registration.waiting) return false;
  registration.waiting.postMessage({ type: 'SKIP_WAITING' });
  return true;
}

export async function clearServiceWorkerRuntimeCache(
  registration: ServiceWorkerRegistration | null
): Promise<boolean> {
  const target = registration?.active ?? (isServiceWorkerSupported() ? navigator.serviceWorker.controller : null);
  if (!target) return false;
  target.postMessage({ type: 'CLEAR_RUNTIME_CACHE' });
  return true;
}

export async function unregisterAllServiceWorkers(): Promise<number> {
  if (!isServiceWorkerSupported()) return 0;
  const registrations = await navigator.serviceWorker.getRegistrations();
  const results = await Promise.all(registrations.map((reg) => reg.unregister()));
  return results.filter(Boolean).length;
}
