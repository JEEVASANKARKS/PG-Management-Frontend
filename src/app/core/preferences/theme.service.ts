import { Injectable, computed, signal } from '@angular/core';

export type AppTheme = 'light' | 'dark' | 'sand' | 'ocean' | 'aurora' | 'rose';

export const APP_THEMES: ReadonlyArray<{ id: AppTheme; label: string; group: 'Mode' | 'Theme' }> = [
  { id: 'light', label: 'Light Mode', group: 'Mode' },
  { id: 'dark', label: 'Dark Mode', group: 'Mode' },
  { id: 'sand', label: 'Warm Sand Editorial', group: 'Theme' },
  { id: 'ocean', label: 'Oceanic Midnight', group: 'Theme' },
  { id: 'aurora', label: 'Aurora Glass', group: 'Theme' },
  { id: 'rose', label: 'Rose Quartz', group: 'Theme' }
];

const THEME_STORAGE_KEY = 'pg-management-theme';

function isAppTheme(value: string | null): value is AppTheme {
  return APP_THEMES.some((option) => option.id === value);
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly themeState = signal<AppTheme>(this.readTheme());
  readonly theme = this.themeState.asReadonly();
  readonly themes = APP_THEMES;
  readonly isDarkSurface = computed(() => ['dark', 'ocean', 'aurora'].includes(this.themeState()));

  constructor() {
    this.apply(this.themeState());
  }

  setTheme(theme: string): void {
    if (!isAppTheme(theme)) {
      throw new Error(`Unsupported theme: ${theme}`);
    }
    if (typeof localStorage !== 'undefined') localStorage.setItem(THEME_STORAGE_KEY, theme);
    this.themeState.set(theme);
    this.apply(theme);
  }

  private readTheme(): AppTheme {
    const storedTheme = typeof localStorage === 'undefined' ? null : localStorage.getItem(THEME_STORAGE_KEY);
    return isAppTheme(storedTheme) ? storedTheme : 'light';
  }

  private apply(theme: AppTheme): void {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', ['dark', 'ocean', 'aurora'].includes(theme));
    root.style.colorScheme = ['dark', 'ocean', 'aurora'].includes(theme) ? 'dark' : 'light';
  }
}
