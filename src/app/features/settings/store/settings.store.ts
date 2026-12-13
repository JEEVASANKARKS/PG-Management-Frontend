import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { Workspace } from '@core/models';
import { SettingsApi } from '../api/settings.api';

@Injectable({ providedIn: 'root' })
export class SettingsStore {
  private readonly api = inject(SettingsApi);
  readonly workspace = signal<Workspace | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  async load(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      this.workspace.set(await firstValueFrom(this.api.get()));
    } catch {
      this.error.set('Could not load workspace settings.');
    } finally {
      this.loading.set(false);
    }
  }

  async save(workspace: Workspace): Promise<Workspace | null> {
    try {
      const saved = await firstValueFrom(this.api.update(workspace));
      this.workspace.set(saved);
      return saved;
    } catch {
      this.error.set('Could not save workspace settings.');
      return null;
    }
  }

  async resetDemo(): Promise<Workspace | null> {
    try {
      const workspace = await firstValueFrom(this.api.resetDemo());
      this.workspace.set(workspace);
      return workspace;
    } catch {
      this.error.set('Could not reset demo data.');
      return null;
    }
  }
}
