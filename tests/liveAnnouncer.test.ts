import { describe, expect, it } from 'vitest';
import { LiveRegionAnnouncer } from '../src/a11y/liveAnnouncer';

describe('LiveRegionAnnouncer (ARIA Live Regions)', () => {
  it('creates polite and assertive sr-only live regions and records announcements', () => {
    const announcer = new LiveRegionAnnouncer({ doc: document, maxHistory: 2 });
    announcer.announce('Collected healthy apple (+50 XP)', 'polite');
    announcer.announce('Obstacle warning ahead!', 'assertive');
    announcer.announce('Level complete', 'polite');

    const politeEl = document.querySelector('[data-fitquest-announcer="polite"]');
    const assertiveEl = document.querySelector('[data-fitquest-announcer="assertive"]');

    expect(politeEl?.getAttribute('aria-live')).toBe('polite');
    expect(assertiveEl?.getAttribute('aria-live')).toBe('assertive');
    expect(assertiveEl?.getAttribute('role')).toBe('alert');
    expect(politeEl?.textContent).toContain('Level complete');

    // Bounded history keeps last 2 announcements
    expect(announcer.getHistory()).toHaveLength(2);
    expect(announcer.getHistory()[0].message).toBe('Obstacle warning ahead!');

    announcer.clear();
    expect(announcer.getHistory()).toHaveLength(0);
    announcer.dispose();
    expect(document.querySelector('[data-fitquest-announcer="polite"]')).toBeNull();
  });

  it('ignores blank announcements and handles headless document safely', () => {
    const announcer = new LiveRegionAnnouncer({ doc: undefined });
    announcer.announce('   ');
    expect(announcer.getHistory()).toHaveLength(0);
    announcer.announce('Hydration milestone reached');
    expect(announcer.getHistory()).toHaveLength(1);
  });
});
