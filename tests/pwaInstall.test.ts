import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  PwaInstallManager,
  detectStandaloneDisplayMode,
  type BeforeInstallPromptEvent,
  type InstallPromptSnapshot,
} from '../src/pwa/installPrompt';

function createFakePromptEvent(outcome: 'accepted' | 'dismissed', platforms: string[] = ['web']): BeforeInstallPromptEvent {
  const event = new Event('beforeinstallprompt', { cancelable: true }) as BeforeInstallPromptEvent;
  Object.defineProperty(event, 'platforms', { value: platforms });
  Object.defineProperty(event, 'prompt', { value: vi.fn().mockResolvedValue(undefined) });
  Object.defineProperty(event, 'userChoice', {
    value: Promise.resolve({ outcome, platform: platforms[0] ?? 'web' }),
  });
  return event;
}

describe('PWA Manifest & Install Prompt Manager', () => {
  it('provides a valid Web App Manifest with standalone metadata and shortcuts', () => {
    const manifestPath = resolve(process.cwd(), 'public/manifest.webmanifest');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as Record<string, unknown>;

    expect(manifest.name).toContain('FitQuest');
    expect(manifest.short_name).toBe('FitQuest');
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('/');
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect((manifest.icons as unknown[]).length).toBeGreaterThanOrEqual(1);
    expect(Array.isArray(manifest.shortcuts)).toBe(true);
    expect((manifest.shortcuts as unknown[]).length).toBeGreaterThanOrEqual(2);
  });

  it('captures beforeinstallprompt and resolves accepted install outcome', async () => {
    const manager = new PwaInstallManager(window);
    const snapshots: InstallPromptSnapshot[] = [];
    const unsubscribe = manager.subscribe((snap) => snapshots.push(snap));

    manager.attach();
    const promptEvent = createFakePromptEvent('accepted', ['android', 'web']);
    window.dispatchEvent(promptEvent);

    expect(promptEvent.defaultPrevented).toBe(true);
    expect(manager.getSnapshot().canPrompt).toBe(true);
    expect(manager.getSnapshot().platforms).toEqual(['android', 'web']);

    const outcome = await manager.promptInstall();
    expect(outcome).toBe('accepted');
    expect(promptEvent.prompt).toHaveBeenCalledTimes(1);
    expect(manager.getSnapshot().status).toBe('accepted');
    expect(manager.getSnapshot().canPrompt).toBe(false);

    window.dispatchEvent(new Event('appinstalled'));
    expect(manager.getSnapshot().status).toBe('installed');
    expect(manager.getSnapshot().isStandalone).toBe(true);
    expect(snapshots.length).toBeGreaterThanOrEqual(3);

    unsubscribe();
    manager.detach();
  });

  it('returns unavailable when no deferred prompt exists and records dismissed outcome', async () => {
    const manager = new PwaInstallManager(window);
    expect(await manager.promptInstall()).toBe('unavailable');

    manager.attach();
    window.dispatchEvent(createFakePromptEvent('dismissed'));
    expect(await manager.promptInstall()).toBe('dismissed');
    expect(manager.getSnapshot().status).toBe('dismissed');
    expect(manager.getSnapshot().lastOutcome).toBe('dismissed');

    manager.detach();
    manager.reset();
    expect(manager.getSnapshot().status).toBe('idle');
  });

  it('detects standalone mode safely from navigator and matchMedia', () => {
    const fakeWin = {
      navigator: { standalone: true },
    } as unknown as Window;
    expect(detectStandaloneDisplayMode(fakeWin)).toBe(true);
    expect(detectStandaloneDisplayMode(undefined)).toBe(false);
  });
});
