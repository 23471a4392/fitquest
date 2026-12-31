export interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export type InstallPromptStatus = 'idle' | 'available' | 'accepted' | 'dismissed' | 'installed';

export interface InstallPromptSnapshot {
  status: InstallPromptStatus;
  canPrompt: boolean;
  isStandalone: boolean;
  platforms: string[];
  lastOutcome: 'accepted' | 'dismissed' | null;
}

type InstallListener = (snapshot: InstallPromptSnapshot) => void;

export function detectStandaloneDisplayMode(win: Window | undefined = typeof window !== 'undefined' ? window : undefined): boolean {
  if (!win) return false;
  const nav = win.navigator as Navigator & { standalone?: boolean };
  if (nav && nav.standalone === true) return true;
  if (typeof win.matchMedia === 'function') {
    return (
      win.matchMedia('(display-mode: standalone)').matches ||
      win.matchMedia('(display-mode: fullscreen)').matches ||
      win.matchMedia('(display-mode: minimal-ui)').matches
    );
  }
  return false;
}

export class PwaInstallManager {
  private deferredPrompt: BeforeInstallPromptEvent | null = null;
  private status: InstallPromptStatus = 'idle';
  private lastOutcome: 'accepted' | 'dismissed' | null = null;
  private readonly listeners = new Set<InstallListener>();
  private readonly targetWindow: Window | undefined;
  private attached = false;

  private readonly handleBeforeInstall = (event: Event): void => {
    event.preventDefault();
    this.deferredPrompt = event as BeforeInstallPromptEvent;
    this.status = 'available';
    this.notify();
  };

  private readonly handleAppInstalled = (): void => {
    this.deferredPrompt = null;
    this.status = 'installed';
    this.lastOutcome = 'accepted';
    this.notify();
  };

  constructor(targetWindow?: Window) {
    this.targetWindow = targetWindow ?? (typeof window !== 'undefined' ? window : undefined);
    if (detectStandaloneDisplayMode(this.targetWindow)) {
      this.status = 'installed';
    }
  }

  public attach(): void {
    if (this.attached || !this.targetWindow) return;
    this.targetWindow.addEventListener('beforeinstallprompt', this.handleBeforeInstall);
    this.targetWindow.addEventListener('appinstalled', this.handleAppInstalled);
    this.attached = true;
  }

  public detach(): void {
    if (!this.attached || !this.targetWindow) return;
    this.targetWindow.removeEventListener('beforeinstallprompt', this.handleBeforeInstall);
    this.targetWindow.removeEventListener('appinstalled', this.handleAppInstalled);
    this.attached = false;
  }

  public getSnapshot(): InstallPromptSnapshot {
    return {
      status: this.status,
      canPrompt: this.deferredPrompt !== null,
      isStandalone: this.status === 'installed' || detectStandaloneDisplayMode(this.targetWindow),
      platforms: this.deferredPrompt?.platforms ? [...this.deferredPrompt.platforms] : [],
      lastOutcome: this.lastOutcome,
    };
  }

  public subscribe(listener: InstallListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public async promptInstall(): Promise<'accepted' | 'dismissed' | 'unavailable'> {
    if (!this.deferredPrompt) {
      return 'unavailable';
    }

    const promptEvent = this.deferredPrompt;
    this.deferredPrompt = null;

    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    this.lastOutcome = choice.outcome;
    this.status = choice.outcome === 'accepted' ? 'accepted' : 'dismissed';
    this.notify();
    return choice.outcome;
  }

  public reset(): void {
    this.deferredPrompt = null;
    this.lastOutcome = null;
    this.status = detectStandaloneDisplayMode(this.targetWindow) ? 'installed' : 'idle';
    this.notify();
  }

  private notify(): void {
    const snapshot = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }
}

export const pwaInstallManager = new PwaInstallManager();
