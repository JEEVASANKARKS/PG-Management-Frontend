import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { VisitorStatus } from '@core/models';
import { VisitorTenantOption, VisitorsApi } from '../api/visitors.api';
import {
  CreateGatePassValue,
  CreateVisitorValue,
  GatePassListItem,
  VisitorListItem,
} from '../models/visitors.model';

interface VisitorsState {
  visitors: VisitorListItem[];
  visitorsTotal: number;
  visitorsQuery: ListQuery;
  gatePasses: GatePassListItem[];
  gatePassesTotal: number;
  gatePassesQuery: ListQuery;
  enabledPropertyNames: string[];
  excludedCount: number;
  tenantOptions: VisitorTenantOption[];
  loading: boolean;
  saving: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class VisitorsStore {
  private readonly api = inject(VisitorsApi);
  private visitorReqId = 0;
  private gatePassReqId = 0;

  private readonly state = signal<VisitorsState>({
    visitors: [],
    visitorsTotal: 0,
    visitorsQuery: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
    gatePasses: [],
    gatePassesTotal: 0,
    gatePassesQuery: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
    enabledPropertyNames: [],
    excludedCount: 0,
    tenantOptions: [],
    loading: false,
    saving: false,
    error: null,
  });

  readonly visitors = computed(() => this.state().visitors);
  readonly visitorsTotal = computed(() => this.state().visitorsTotal);
  readonly visitorsQuery = computed(() => this.state().visitorsQuery);
  readonly gatePasses = computed(() => this.state().gatePasses);
  readonly gatePassesTotal = computed(() => this.state().gatePassesTotal);
  readonly gatePassesQuery = computed(() => this.state().gatePassesQuery);
  readonly enabledPropertyNames = computed(() => this.state().enabledPropertyNames);
  readonly excludedCount = computed(() => this.state().excludedCount);
  readonly tenantOptions = computed(() => this.state().tenantOptions);
  readonly loading = computed(() => this.state().loading);
  readonly saving = computed(() => this.state().saving);
  readonly error = computed(() => this.state().error);

  async loadVisitors(query: Partial<ListQuery> = {}): Promise<void> {
    const reqId = ++this.visitorReqId;
    const nextQuery: ListQuery = {
      ...this.state().visitorsQuery,
      ...query,
      filters: query.filters !== undefined ? query.filters : this.state().visitorsQuery.filters,
    };
    this.state.update((current) => ({ ...current, loading: true, error: null, visitorsQuery: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.listVisitors(nextQuery));
      if (reqId !== this.visitorReqId) return;
      this.state.update((current) => ({
        ...current,
        visitors: result.data,
        visitorsTotal: result.meta?.total ?? result.data.length,
        enabledPropertyNames: result.enabledPropertyNames,
        excludedCount: result.excludedCount,
        loading: false,
      }));
    } catch {
      if (reqId !== this.visitorReqId) return;
      this.state.update((current) => ({
        ...current,
        visitors: [],
        loading: false,
        error: 'Could not load visitor log.',
      }));
    }
  }

  async loadGatePasses(query: Partial<ListQuery> = {}): Promise<void> {
    const reqId = ++this.gatePassReqId;
    const nextQuery: ListQuery = {
      ...this.state().gatePassesQuery,
      ...query,
      filters: query.filters !== undefined ? query.filters : this.state().gatePassesQuery.filters,
    };
    this.state.update((current) => ({ ...current, loading: true, error: null, gatePassesQuery: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.listGatePasses(nextQuery));
      if (reqId !== this.gatePassReqId) return;
      this.state.update((current) => ({
        ...current,
        gatePasses: result.data,
        gatePassesTotal: result.meta?.total ?? result.data.length,
        enabledPropertyNames: result.enabledPropertyNames,
        excludedCount: result.excludedCount,
        loading: false,
      }));
    } catch {
      if (reqId !== this.gatePassReqId) return;
      this.state.update((current) => ({
        ...current,
        gatePasses: [],
        loading: false,
        error: 'Could not load gate passes.',
      }));
    }
  }

  async loadTenantOptions(): Promise<void> {
    try {
      const options = await firstValueFrom(this.api.listTenantOptions());
      this.state.update((current) => ({ ...current, tenantOptions: options }));
    } catch {
      this.state.update((current) => ({ ...current, tenantOptions: [] }));
    }
  }

  async createVisitor(value: CreateVisitorValue): Promise<void> {
    this.state.update((current) => ({ ...current, saving: true }));
    try {
      await firstValueFrom(this.api.createVisitor(value));
      this.state.update((current) => ({ ...current, saving: false }));
      await this.loadVisitors();
    } catch (error) {
      this.state.update((current) => ({ ...current, saving: false }));
      throw error;
    }
  }

  async setVisitorStatus(visitorId: string, status: VisitorStatus): Promise<void> {
    await firstValueFrom(this.api.setVisitorStatus(visitorId, status));
    await this.loadVisitors();
  }

  async createGatePass(value: CreateGatePassValue): Promise<void> {
    this.state.update((current) => ({ ...current, saving: true }));
    try {
      await firstValueFrom(this.api.createGatePass(value));
      this.state.update((current) => ({ ...current, saving: false }));
      await this.loadGatePasses();
    } catch (error) {
      this.state.update((current) => ({ ...current, saving: false }));
      throw error;
    }
  }

  async decideGatePass(passId: string, decision: 'approved' | 'rejected'): Promise<void> {
    await firstValueFrom(this.api.decideGatePass(passId, decision));
    await this.loadGatePasses();
  }

  async cancelGatePass(passId: string): Promise<void> {
    await firstValueFrom(this.api.cancelGatePass(passId));
    await this.loadGatePasses();
  }
}
