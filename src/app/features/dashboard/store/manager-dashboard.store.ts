import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ManagerDashboardSummary } from '@core/models';
import { DashboardApi } from '../api/dashboard.api';

interface ManagerDashboardState {
  summary: ManagerDashboardSummary | null;
  loading: boolean;
  error: string | null;
  propertyId: string;
}

@Injectable({ providedIn: 'root' })
export class ManagerDashboardStore {
  private readonly api = inject(DashboardApi);
  private requestCounter = 0;

  private readonly state = signal<ManagerDashboardState>({
    summary: null,
    loading: false,
    error: null,
    propertyId: 'all',
  });

  readonly summary = computed(() => this.state().summary);
  readonly kpis = computed(() => this.state().summary?.kpis ?? null);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly visitorsEnabled = computed(() => this.state().summary?.visitorsEnabled ?? false);
  readonly occupancyByProperty = computed(() => this.state().summary?.occupancyByProperty ?? []);
  readonly openComplaints = computed(() => this.state().summary?.openComplaints ?? []);
  readonly pendingKyc = computed(() => this.state().summary?.pendingKyc ?? []);
  readonly myPendingRequests = computed(() => this.state().summary?.myPendingRequests ?? []);
  readonly upcomingDues = computed(() => this.state().summary?.upcomingDues ?? []);
  readonly todayVisitors = computed(() => this.state().summary?.todayVisitors ?? []);

  async load(propertyId = 'all'): Promise<void> {
    const requestId = ++this.requestCounter;
    this.state.update((current) => ({ ...current, loading: true, error: null, propertyId }));
    try {
      const summary = await firstValueFrom(this.api.getManagerSummary(propertyId));
      if (requestId !== this.requestCounter) return;
      this.state.update((current) => ({ ...current, summary, loading: false }));
    } catch {
      if (requestId !== this.requestCounter) return;
      this.state.update((current) => ({
        ...current,
        loading: false,
        error: 'Could not load manager dashboard.',
      }));
    }
  }
}
