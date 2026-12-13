import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { ReportsApi } from '../api/reports.api';
import { ReportTab, ReportsHubResponse } from '../models/reports.model';

interface ReportsState {
  hub: ReportsHubResponse | null;
  query: ListQuery;
  activeTab: ReportTab;
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class ReportsStore {
  private readonly api = inject(ReportsApi);
  private reqCounter = 0;

  private readonly state = signal<ReportsState>({
    hub: null,
    query: { ...DEFAULT_LIST_QUERY, pageSize: 50 },
    activeTab: 'occupancy',
    loading: false,
    error: null,
  });

  readonly hub = computed(() => this.state().hub);
  readonly query = computed(() => this.state().query);
  readonly activeTab = computed(() => this.state().activeTab);
  readonly occupancy = computed(() => this.state().hub?.occupancy ?? []);
  readonly collections = computed(() => this.state().hub?.collections ?? []);
  readonly duesAging = computed(() => this.state().hub?.duesAging ?? []);
  readonly complaintResolution = computed(() => this.state().hub?.complaintResolution ?? []);
  readonly enabledPropertyNames = computed(() => this.state().hub?.enabledPropertyNames ?? []);
  readonly excludedCount = computed(() => this.state().hub?.excludedCount ?? 0);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);

  setTab(tab: ReportTab): void {
    this.state.update((current) => ({ ...current, activeTab: tab }));
  }

  async load(query: Partial<ListQuery> = {}): Promise<void> {
    const reqId = ++this.reqCounter;
    const nextQuery: ListQuery = {
      ...this.state().query,
      ...query,
      filters: query.filters !== undefined ? query.filters : this.state().query.filters,
    };
    this.state.update((current) => ({ ...current, loading: true, error: null, query: nextQuery }));
    try {
      const hub = await firstValueFrom(this.api.getHub(nextQuery));
      if (reqId !== this.reqCounter) return;
      this.state.update((current) => ({ ...current, hub, loading: false }));
    } catch {
      if (reqId !== this.reqCounter) return;
      this.state.update((current) => ({
        ...current,
        hub: null,
        loading: false,
        error: 'Could not load reports.',
      }));
    }
  }

  async exportCsv(): Promise<{ csv: string; fileName: string }> {
    return firstValueFrom(this.api.exportCsv(this.state().activeTab, this.state().query));
  }
}
