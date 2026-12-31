export interface KeyboardShortcut {
  id: string;
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  description: string;
  category: 'gameplay' | 'navigation' | 'accessibility' | 'system';
  handler: (event: KeyboardEvent) => void;
}

export function normalizeShortcutSignature(shortcut: {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
}): string {
  const parts: string[] = [];
  if (shortcut.ctrl) parts.push('ctrl');
  if (shortcut.alt) parts.push('alt');
  if (shortcut.shift) parts.push('shift');
  parts.push(shortcut.key.toLowerCase());
  return parts.join('+');
}

function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof (target as HTMLElement).tagName !== 'string') return false;
  const el = target as HTMLElement;
  const tag = el.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
}

export class KeyboardShortcutRegistry {
  private readonly shortcuts = new Map<string, KeyboardShortcut>();
  private readonly signatures = new Map<string, string>();
  private enabled = true;

  public register(shortcut: KeyboardShortcut): void {
    const signature = normalizeShortcutSignature(shortcut);
    const conflictingId = this.signatures.get(signature);
    if (conflictingId && conflictingId !== shortcut.id) {
      throw new Error(`Shortcut conflict: "${signature}" is already bound to "${conflictingId}"`);
    }
    this.unregister(shortcut.id);
    this.shortcuts.set(shortcut.id, shortcut);
    this.signatures.set(signature, shortcut.id);
  }

  public unregister(id: string): boolean {
    const existing = this.shortcuts.get(id);
    if (!existing) return false;
    this.shortcuts.delete(id);
    this.signatures.delete(normalizeShortcutSignature(existing));
    return true;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public list(): KeyboardShortcut[] {
    return [...this.shortcuts.values()];
  }

  public handleKeyEvent(event: KeyboardEvent): boolean {
    if (!this.enabled) return false;
    if (isEditableElement(event.target) && !event.ctrlKey && !event.altKey) {
      return false;
    }

    const sig = normalizeShortcutSignature({
      key: event.key,
      ctrl: event.ctrlKey || event.metaKey,
      shift: event.shiftKey,
      alt: event.altKey,
    });
    const id = this.signatures.get(sig);
    if (!id) return false;
    const shortcut = this.shortcuts.get(id);
    if (!shortcut) return false;

    event.preventDefault();
    shortcut.handler(event);
    return true;
  }
}

export const DEFAULT_GAMEPLAY_SHORTCUTS_META: ReadonlyArray<{
  id: string;
  label: string;
  keys: string;
  category: KeyboardShortcut['category'];
}> = [
  { id: 'move-left', label: 'Switch to left lane', keys: 'ArrowLeft / A', category: 'gameplay' },
  { id: 'move-right', label: 'Switch to right lane', keys: 'ArrowRight / D', category: 'gameplay' },
  { id: 'jump', label: 'Jump obstacle', keys: 'ArrowUp / W / Space', category: 'gameplay' },
  { id: 'pause', label: 'Pause or resume run', keys: 'P / Escape', category: 'system' },
  { id: 'mute', label: 'Toggle sound effects', keys: 'M', category: 'accessibility' },
];
