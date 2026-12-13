import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { TenantsApi } from '../api/tenants.api';
import { TenantDetailView, TenantListItem } from '../models/tenant-list-item';
import { OnboardingValue } from '../models/tenant.validators';
import { KycDocument, KycDocumentStatus } from '@core/models';
import { AllocationApi, AllocationActionValue } from '../api/allocation.api';

@Injectable({ providedIn: 'root' })
export class TenantsStore {
  private readonly api = inject(TenantsApi);
  private readonly allocationApi = inject(AllocationApi);
  private readonly state = signal<{ data: TenantListItem[]; detail: TenantDetailView | null; loading: boolean; error: string | null; total: number; query: ListQuery }>({
    data: [], detail: null, loading: false, error: null, total: 0, query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
  });
  readonly data = computed(() => this.state().data);
  readonly detail = computed(() => this.state().detail);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);

  async load(query: Partial<ListQuery> = {}): Promise<void> {
    const nextQuery = { ...this.state().query, ...query, filters: { ...this.state().query.filters, ...(query.filters ?? {}) } };
    this.state.update((state) => ({ ...state, loading: true, error: null, query: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.list(nextQuery));
      this.state.update((state) => ({ ...state, data: result.data, total: result.meta?.total ?? result.data.length, loading: false }));
    } catch {
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load tenants.' }));
    }
  }

  async loadDetail(id: string): Promise<void> {
    this.state.update((state) => ({ ...state, loading: true, error: null }));
    try {
      const detail = await firstValueFrom(this.api.get(id));
      this.state.update((state) => ({ ...state, detail, loading: false }));
    } catch {
      this.state.update((state) => ({ ...state, detail: null, loading: false, error: 'Tenant not found.' }));
    }
  }

  setSearch(q: string): void { void this.load({ q, page: 1 }); }
  setPage(page: number): void { void this.load({ page }); }
  setFilter(key: string, value: string): void { void this.load({ page: 1, filters: { ...this.state().query.filters, [key]: value } }); }
  clearFilters(): void { void this.load({ page: 1, q: undefined, filters: {} }); }
  async onboard(value: OnboardingValue): Promise<boolean> {
    try {
      await firstValueFrom(this.api.onboard(value));
      await this.load();
      return true;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not onboard tenant.' }));
      return false;
    }
  }
  async reviewDocument(tenantId: string, documentId: string, status: KycDocumentStatus, note: string): Promise<boolean> {
    try {
      await firstValueFrom(this.api.reviewDocument(tenantId, documentId, status, note));
      await this.loadDetail(tenantId);
      return true;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not review document.' }));
      return false;
    }
  }
  async submitDocument(tenantId: string, document: KycDocument): Promise<boolean> {
    try {
      await firstValueFrom(this.api.submitDocument(tenantId, document));
      await this.loadDetail(tenantId);
      return true;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not submit document.' }));
      return false;
    }
  }
  async assign(tenantId: string, value: AllocationActionValue): Promise<boolean> {
    try {
      await firstValueFrom(this.allocationApi.assign(tenantId, value));
      await this.loadDetail(tenantId);
      return true;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not assign bed.' }));
      return false;
    }
  }
  async move(tenantId: string, value: AllocationActionValue): Promise<boolean> {
    try {
      await firstValueFrom(this.allocationApi.move(tenantId, value));
      await this.loadDetail(tenantId);
      return true;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not move bed.' }));
      return false;
    }
  }
  async checkout(tenantId: string, value: AllocationActionValue): Promise<boolean> {
    try {
      await firstValueFrom(this.allocationApi.checkout(tenantId, value));
      await this.loadDetail(tenantId);
      return true;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not check out tenant.' }));
      return false;
    }
  }
  async updateDeposit(tenantId: string, status: 'pending' | 'paid' | 'refunded'): Promise<boolean> {
    try {
      await firstValueFrom(this.allocationApi.deposit(tenantId, status));
      await this.loadDetail(tenantId);
      return true;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not update deposit.' }));
      return false;
    }
  }
}
