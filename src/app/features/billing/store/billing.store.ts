import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { BillingApi, BillingKpis } from '../api/billing.api';
import { BillDetailView, BillingListItem } from '../models/billing-list-item';

@Injectable({ providedIn: 'root' })
export class BillingStore {
  private readonly api = inject(BillingApi);
  private readonly state = signal<{
    data: BillingListItem[];
    detail: BillDetailView | null;
    kpis: BillingKpis;
    loading: boolean;
    error: string | null;
    total: number;
    query: ListQuery;
  }>({
    data: [], detail: null, kpis: { billed: 0, collected: 0, outstanding: 0, overdueCount: 0 },
    loading: false, error: null, total: 0, query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
  });
  readonly data = computed(() => this.state().data);
  readonly detail = computed(() => this.state().detail);
  readonly kpis = computed(() => this.state().kpis);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);
  readonly tenantBills = signal<BillingListItem[]>([]);
  readonly tenantCurrent = signal<BillingListItem | null>(null);

  async loadTenant(): Promise<void> {
    this.state.update((state) => ({ ...state, loading: true, error: null }));
    try {
      const result = await firstValueFrom(this.api.tenantList());
      this.tenantBills.set(result.data);
      this.tenantCurrent.set(result.current ?? null);
      this.state.update((state) => ({ ...state, loading: false }));
    } catch {
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load bills.' }));
    }
  }

  async load(query: Partial<ListQuery> = {}): Promise<void> {
    const nextQuery = { ...this.state().query, ...query, filters: { ...this.state().query.filters, ...(query.filters ?? {}) } };
    this.state.update((state) => ({ ...state, loading: true, error: null, query: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.list(nextQuery));
      this.state.update((state) => ({ ...state, data: result.data, kpis: result.kpis, total: result.meta?.total ?? result.data.length, loading: false }));
    } catch {
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load bills.' }));
    }
  }

  async loadDetail(id: string): Promise<void> {
    try {
      const detail = await firstValueFrom(this.api.get(id));
      this.state.update((state) => ({ ...state, detail }));
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not load bill details.' }));
    }
  }

  async loadTenantDetail(id: string): Promise<void> {
    try {
      const detail = await firstValueFrom(this.api.tenantGet(id));
      this.state.update((state) => ({ ...state, detail }));
    } catch {
      this.state.update((state) => ({ ...state, detail: null, error: 'Bill not found.' }));
    }
  }

  async generate(period: string): Promise<void> {
    await firstValueFrom(this.api.generate(period));
    await this.load();
  }

  async recordPayment(id: string, amount: number, method: 'cash' | 'upi' | 'bank_transfer' | 'card', reference: string): Promise<void> {
    await firstValueFrom(this.api.recordPayment(id, amount, method, reference));
    await this.load();
  }

  async voidBill(id: string): Promise<void> {
    await firstValueFrom(this.api.voidBill(id));
    await this.load();
  }

  async adjust(id: string, amount: number, label: string): Promise<void> {
    await firstValueFrom(this.api.adjust(id, amount, label));
    await this.load();
  }

  setFilter(key: string, value: string): void { void this.load({ page: 1, filters: { ...this.state().query.filters, [key]: value } }); }
  setSearch(q: string): void { void this.load({ q, page: 1 }); }
  setPage(page: number): void { void this.load({ page }); }
  setPeriod(period: string): void { void this.load({ page: 1, filters: { ...this.state().query.filters, period } }); }
  clearFilters(): void { void this.load({ page: 1, q: undefined, filters: {} }); }
}
