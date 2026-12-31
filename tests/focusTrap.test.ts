import { describe, expect, it, vi } from 'vitest';
import { FocusTrap, getFocusableElements } from '../src/a11y/focusTrap';

describe('FocusTrap & Modal Keyboard Handling', () => {
  it('wraps Tab and Shift+Tab inside modal container and invokes onEscape', () => {
    document.body.innerHTML = `
      <button id="opener">Open</button>
      <div id="modal">
        <button id="first">First</button>
        <input id="middle" type="text" />
        <button id="disabled" disabled>Disabled</button>
        <button id="last">Last</button>
      </div>
    `;

    const opener = document.getElementById('opener') as HTMLButtonElement;
    const modal = document.getElementById('modal') as HTMLDivElement;
    const first = document.getElementById('first') as HTMLButtonElement;
    const last = document.getElementById('last') as HTMLButtonElement;
    opener.focus();

    expect(getFocusableElements(modal)).toHaveLength(3);

    const onEscape = vi.fn();
    const trap = new FocusTrap(modal, { onEscape });
    trap.activate();
    expect(document.activeElement).toBe(first);

    // Shift+Tab from first wraps to last
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(last);

    // Tab from last wraps back to first
    last.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
    expect(document.activeElement).toBe(first);

    // Escape calls handler
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(onEscape).toHaveBeenCalledTimes(1);

    // Deactivate restores opener focus
    trap.deactivate();
    expect(trap.isActive()).toBe(false);
    expect(document.activeElement).toBe(opener);
  });
});
