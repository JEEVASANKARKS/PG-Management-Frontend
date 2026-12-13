import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { AdminSummaryReport } from '@core/models';
import { ChartBarItem, ChartPoint, ChartSeries } from '@shared/ui';
import { DashboardApi } from '../api/dashboard.api';

interface AdminDashboardState {
  summary: AdminSummaryReport | null;
  loading: boolean;
  error: string | null;
  propertyId: string;
}

@Injectable({ providedIn: 'root' })
export class AdminDashboardStore {
  private readonly api = inject(DashboardApi);
  private requestCounter = 0;

  private readonly state = signal<AdminDashboardState>({
    summary: null,
    loading: false,
    error: null,
    propertyId: 'all',
  });

  readonly summary = computed(() => this.state().summary);
  readonly kpis = computed(() => this.state().summary?.kpis ?? null);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly propertyId = computed(() => this.state().propertyId);

  readonly occupancyByProperty = computed(() => this.state().summary?.occupancyByProperty ?? []);
  readonly collections6Months = computed(() => this.state().summary?.collections6Months ?? []);
  readonly duesAging = computed(() => this.state().summary?.duesAging ?? []);
  readonly complaintsByCategory = computed(() => this.state().summary?.complaintsByCategory ?? []);

  readonly occupancyChartItems = computed<ChartBarItem[]>(() =>
    this.occupancyByProperty().map((item) => ({
      label: item.propertyCode,
      values: [item.occupancyPercent],
    })),
  );

  readonly collectionsChartSeries = computed<ChartSeries[]>(() => {
    const months = this.collections6Months();
    if (months.length === 0) return [];
    return [
      { label: 'Billed', tone: 'brand', values: months.map((item) => Math.round(item.billed / 100)) },
      { label: 'Collected', tone: 'teal', values: months.map((item) => Math.round(item.collected / 100)) },
    ];
  });

  readonly collectionsSparkline = computed<number[]>(() =>
    this.collections6Months().map((item) => Math.round(item.collected / 100)),
  );

  readonly duesAgingChartItems = computed<ChartBarItem[]>(() =>
    this.duesAging().map((bucket) => ({
      label: bucket.label.replace(' days', 'd'),
      values: [bucket.sharePercent],
    })),
  );

  readonly complaintsChartItems = computed<ChartPoint[]>(() =>
    this.complaintsByCategory().map((item) => ({
      label: item.label,
      value: item.count,
    })),
  );

  readonly pendingApprovals = computed(() => this.state().summary?.pendingApprovals ?? []);
  readonly overdueTenants = computed(() => this.state().summary?.overdueTenants ?? []);
  readonly recentActivity = computed(() => this.state().summary?.recentActivity ?? []);

  async load(propertyId = 'all'): Promise<void> {
    const requestId = ++this.requestCounter;
    this.state.update((current) => ({
      ...current,
      loading: true,
      error: null,
      propertyId,
    }));

    try {
      const summary = await firstValueFrom(this.api.getAdminSummary(propertyId));
      if (requestId !== this.requestCounter) return;
      this.state.update((current) => ({
        ...current,
        summary,
        loading: false,
      }));
    } catch {
      if (requestId !== this.requestCounter) return;
      this.state.update((current) => ({
        ...current,
        loading: false,
        error: 'Could not load dashboard summary.',
      }));
    }
  }
}
