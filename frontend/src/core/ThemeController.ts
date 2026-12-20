export type ThemeMode = 'light' | 'dark';

type ThemeListener = (theme: ThemeMode) => void;

const THEME_STORAGE_KEY = 'resilia.theme.v1';

/**
 * Encapsulates light/dark theme persistence and DOM attribute updates.
 */
export class ThemeController {
  #theme: ThemeMode;
  readonly #listeners = new Set<ThemeListener>();

  constructor() {
    this.#theme = this.#resolveInitialTheme();
    this.#applyToDocument();
  }

  get theme(): ThemeMode {
    return this.#theme;
  }

  toggle(): ThemeMode {
    this.#theme = this.#theme === 'light' ? 'dark' : 'light';
    this.#applyToDocument();
    this.#persist();
    for (const listener of this.#listeners) {
      listener(this.#theme);
    }
    return this.#theme;
  }

  subscribe(listener: ThemeListener): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  #resolveInitialTheme(): ThemeMode {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'light';
  }

  #applyToDocument(): void {
    document.documentElement.setAttribute('data-theme', this.#theme);
  }

  #persist(): void {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, this.#theme);
    } catch {
      // Ignore storage errors
    }
  }
}

export const themeController = new ThemeController();
