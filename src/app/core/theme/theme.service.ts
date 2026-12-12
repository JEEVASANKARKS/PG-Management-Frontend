import { DOCUMENT } from '@angular/common';
import { computed, effect, inject, Injectable, signal } from '@angular/core';

import { StorageService } from '@core/context';

export type ThemeMode = 'light' | 'dark' | 'system';
export type AppliedTheme = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(StorageService);
  private readonly systemPreference = typeof window === 'undefined'
    ? null
    : window.matchMedia('(prefers-color-scheme: dark)');

  readonly mode = signal<ThemeMode>(this.readMode());
  readonly appliedTheme = signal<AppliedTheme>(this.resolve(this.mode()));
  readonly isDark = computed(() => this.appliedTheme() === 'dark');

  constructor() {
    effect(() => this.apply(this.mode()));
    this.systemPreference?.addEventListener('change', () => {
      if (this.mode() === 'system') this.apply('system');
    });
  }

  setMode(mode: ThemeMode): void {
    this.storage.set('theme', mode);
    this.mode.set(mode);
    this.apply(mode);
  }

  toggle(): void {
    this.setMode(this.isDark() ? 'light' : 'dark');
  }

  private readMode(): ThemeMode {
    const stored = this.storage.get<ThemeMode>('theme', 'system');
    return stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  }

  private resolve(mode: ThemeMode): AppliedTheme {
    if (mode !== 'system') return mode;
    return this.systemPreference?.matches ? 'dark' : 'light';
  }

  private apply(mode: ThemeMode): void {
    const theme = this.resolve(mode);
    this.appliedTheme.set(theme);
    this.document.documentElement.dataset['theme'] = theme;
    this.document.documentElement.style.colorScheme = theme;
  }
}
