const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return candidates.filter((el) => el.getAttribute('aria-hidden') !== 'true');
}

export interface FocusTrapOptions {
  onEscape?: () => void;
  restoreFocus?: boolean;
  initialFocusEl?: HTMLElement | null;
}

export class FocusTrap {
  private readonly container: HTMLElement;
  private readonly onEscape: (() => void) | undefined;
  private readonly restoreFocus: boolean;
  private readonly initialFocusEl: HTMLElement | null;
  private previouslyFocused: HTMLElement | null = null;
  private active = false;

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (!this.active) return;

    if (event.key === 'Escape') {
      if (this.onEscape) {
        event.preventDefault();
        this.onEscape();
      }
      return;
    }

    if (event.key !== 'Tab') return;
    const focusables = getFocusableElements(this.container);
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const activeEl = document.activeElement as HTMLElement | null;

    if (event.shiftKey) {
      if (!activeEl || activeEl === first || !this.container.contains(activeEl)) {
        event.preventDefault();
        last.focus();
      }
    } else if (!activeEl || activeEl === last || !this.container.contains(activeEl)) {
      event.preventDefault();
      first.focus();
    }
  };

  constructor(container: HTMLElement, options?: FocusTrapOptions) {
    this.container = container;
    this.onEscape = options?.onEscape;
    this.restoreFocus = options?.restoreFocus ?? true;
    this.initialFocusEl = options?.initialFocusEl ?? null;
  }

  public activate(): void {
    if (this.active) return;
    this.active = true;
    this.previouslyFocused =
      typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null;
    this.container.addEventListener('keydown', this.handleKeyDown);

    const target = this.initialFocusEl ?? getFocusableElements(this.container)[0] ?? null;
    target?.focus();
  }

  public deactivate(): void {
    if (!this.active) return;
    this.active = false;
    this.container.removeEventListener('keydown', this.handleKeyDown);
    if (this.restoreFocus && this.previouslyFocused && typeof this.previouslyFocused.focus === 'function') {
      this.previouslyFocused.focus();
    }
    this.previouslyFocused = null;
  }

  public isActive(): boolean {
    return this.active;
  }
}
