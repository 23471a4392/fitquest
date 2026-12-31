import { describe, expect, it, vi } from 'vitest';
import { KeyboardShortcutRegistry, normalizeShortcutSignature } from '../src/a11y/keyboardShortcuts';

describe('KeyboardShortcutRegistry', () => {
  it('registers, dispatches, ignores editable targets, and prevents conflicts', () => {
    const registry = new KeyboardShortcutRegistry();
    const onPause = vi.fn();
    const onSearch = vi.fn();

    registry.register({
      id: 'pause',
      key: 'p',
      description: 'Pause run',
      category: 'system',
      handler: onPause,
    });
    registry.register({
      id: 'search',
      key: 'k',
      ctrl: true,
      description: 'Quick search nutrition',
      category: 'navigation',
      handler: onSearch,
    });

    expect(normalizeShortcutSignature({ key: 'K', ctrl: true })).toBe('ctrl+k');
    expect(() =>
      registry.register({
        id: 'dup',
        key: 'P',
        description: 'Duplicate',
        category: 'system',
        handler: vi.fn(),
      })
    ).toThrow(/conflict/i);

    const keyP = new KeyboardEvent('keydown', { key: 'p', cancelable: true });
    expect(registry.handleKeyEvent(keyP)).toBe(true);
    expect(onPause).toHaveBeenCalledTimes(1);
    expect(keyP.defaultPrevented).toBe(true);

    // Ignored when typing in an input without modifier
    const input = document.createElement('input');
    const typedP = new KeyboardEvent('keydown', { key: 'p', cancelable: true });
    Object.defineProperty(typedP, 'target', { value: input });
    expect(registry.handleKeyEvent(typedP)).toBe(false);

    // Allowed with ctrl modifier even in input
    const ctrlK = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, cancelable: true });
    Object.defineProperty(ctrlK, 'target', { value: input });
    expect(registry.handleKeyEvent(ctrlK)).toBe(true);
    expect(onSearch).toHaveBeenCalledTimes(1);

    registry.setEnabled(false);
    expect(registry.handleKeyEvent(new KeyboardEvent('keydown', { key: 'p' }))).toBe(false);

    expect(registry.unregister('pause')).toBe(true);
    expect(registry.list()).toHaveLength(1);
  });
});
