# FitQuest Accessibility & Keyboard Navigation Guide (WCAG 2.1 AA)

## Modules Added (`src/a11y/`)

- **`contrastChecker.ts`** — Computes WCAG 2.1 relative luminance and contrast ratios (`AA` >= 4.5:1 normal / 3.0:1 large; `AAA` >= 7.0:1) and validates FitQuest's dark-theme tokens (`FITQUEST_THEME_PAIRS`).
- **`liveAnnouncer.ts`** — Manages screen-reader-only `role="status"` (`polite`) and `role="alert"` (`assertive`) ARIA live regions for non-visual gameplay and nutrition updates.
- **`focusTrap.ts`** — Traps `Tab` / `Shift+Tab` inside active dialogs, handles `Escape` dismissal, and restores focus to the opener element.
- **`keyboardShortcuts.ts`** — Conflict-checked keyboard shortcut registry that ignores bare keystrokes inside form fields while keeping modifier shortcuts active.
- **`preferences.ts`** — Persists reduced-motion, high-contrast, large-text, screen-reader alert, and metric/imperial unit preferences and toggles root CSS classes (`fq-reduced-motion`, `fq-high-contrast`, `fq-large-text`).

## Gameplay Keyboard Controls

| Action | Shortcut |
| :--- | :--- |
| Switch left lane | `ArrowLeft` / `A` |
| Switch right lane | `ArrowRight` / `D` |
| Jump obstacle | `ArrowUp` / `W` / `Space` |
| Pause / Resume | `P` / `Escape` |
| Toggle mute | `M` |

## Internationalization (`src/i18n/`)

- Full dictionary key parity across **English (`en`)**, **Telugu (`te`)**, and **Hindi (`hi`)**.
- Locale-aware numeric formatting and metric/imperial conversion (`kg`/`lb`, `km`/`mi`, `min/km` ↔ `min/mi`).
