import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { TenantHomeSummary } from '@core/models';
import { DashboardApi } from '../api/dashboard.api';

interface TenantHomeState {
  home: TenantHomeSummary | null;
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class TenantHomeStore {
  private readonly api = inject(DashboardApi);
  private requestCounter = 0;

  private readonly state = signal<TenantHomeState>({
    home: null,
    loading: false,
    error: null,
  });

  readonly home = computed(() => this.state().home);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly stay = computed(() => this.state().home?.stay ?? null);
  readonly currentBill = computed(() => this.state().home?.currentBill ?? null);
  readonly openComplaintsCount = computed(() => this.state().home?.openComplaintsCount ?? 0);
  readonly openComplaints = computed(() => this.state().home?.openComplaints ?? []);
  readonly announcements = computed(() => this.state().home?.announcements ?? []);
  readonly todayMenu = computed(() => this.state().home?.todayMenu ?? null);

  async load(): Promise<void> {
    const requestId = ++this.requestCounter;
    this.state.update((current) => ({ ...current, loading: true, error: null }));
    try {
      const home = await firstValueFrom(this.api.getTenantHome());
      if (requestId !== this.requestCounter) return;
      this.state.update((current) => ({ ...current, home, loading: false }));
    } catch {
      if (requestId !== this.requestCounter) return;
      this.state.update((current) => ({
        ...current,
        loading: false,
        error: 'Could not load your home summary.',
      }));
    }
  }
}
