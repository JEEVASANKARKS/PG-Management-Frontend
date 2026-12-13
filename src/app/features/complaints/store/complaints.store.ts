import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { Complaint } from '@core/models';
import { ComplaintsApi, ComplaintCreateValue } from '../api/complaints.api';
import { ComplaintListItem } from '../models/complaint-list-item';

@Injectable({ providedIn: 'root' })
export class ComplaintsStore {
  private readonly api = inject(ComplaintsApi);
  private readonly state = signal<{ data: ComplaintListItem[]; detail: ComplaintListItem | null; loading: boolean; error: string | null; total: number; query: ListQuery }>({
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
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load complaints.' }));
    }
  }

  async loadDetail(id: string): Promise<void> {
    try {
      const detail = await firstValueFrom(this.api.get(id));
      this.state.update((state) => ({ ...state, detail }));
    } catch {
      this.state.update((state) => ({ ...state, detail: null, error: 'Complaint not found.' }));
    }
  }

  async create(value: ComplaintCreateValue): Promise<Complaint | null> {
    try {
      const created = await firstValueFrom(this.api.create(value));
      await this.load();
      return created;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not create complaint.' }));
      return null;
    }
  }

  async setStatus(id: string, status: Complaint['status']): Promise<void> {
    await firstValueFrom(this.api.setStatus(id, status));
    await this.loadDetail(id);
  }

  async assign(id: string, name: string, userId?: string): Promise<void> {
    await firstValueFrom(this.api.assign(id, name, userId));
    await this.loadDetail(id);
  }

  async comment(id: string, text: string): Promise<void> {
    await firstValueFrom(this.api.comment(id, text));
    await this.loadDetail(id);
  }

  setSearch(q: string): void { void this.load({ q, page: 1 }); }
  setFilter(key: string, value: string): void { void this.load({ page: 1, filters: { ...this.state().query.filters, [key]: value } }); }
  setPage(page: number): void { void this.load({ page }); }
  clearFilters(): void { void this.load({ page: 1, q: undefined, filters: {} }); }
}
