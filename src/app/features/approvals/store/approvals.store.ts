import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { AuthService } from '@core/auth';
import { ChangeRequest } from '@core/models';
import { ApprovalsApi } from '../api/approvals.api';

@Injectable({ providedIn: 'root' })
export class ApprovalsStore {
  private readonly api = inject(ApprovalsApi);
  private readonly auth = inject(AuthService);
  private readonly state = signal<{ data: ChangeRequest[]; loading: boolean; error: string | null; total: number; query: ListQuery }>({
    data: [], loading: false, error: null, total: 0, query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
  });
  readonly data = computed(() => this.state().data);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);
  readonly pendingCount = signal(0);
  readonly selected = signal<ChangeRequest | null>(null);
  select(request: ChangeRequest): void { this.selected.set(request); }

  async load(mine = false): Promise<void> {
    this.state.update((state) => ({ ...state, loading: true, error: null }));
    try {
      const result = await firstValueFrom(this.api.list(this.state().query, mine));
      this.state.update((state) => ({ ...state, data: result.data, total: result.meta?.total ?? result.data.length, loading: false }));
    } catch {
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load change requests.' }));
    }
  }

  async refreshPendingCount(): Promise<void> {
    if (this.auth.user()?.role !== 'admin') { this.pendingCount.set(0); return; }
    try { this.pendingCount.set(await firstValueFrom(this.api.count())); } catch { this.pendingCount.set(0); }
  }

  setFilter(key: string, value: string): void {
    const filters = { ...this.state().query.filters, [key]: value };
    if (!value) delete filters[key];
    this.state.update((state) => ({ ...state, query: { ...state.query, page: 1, filters } }));
  }

  setPage(page: number): void { this.state.update((state) => ({ ...state, query: { ...state.query, page } })); }

  async approve(id: string, packageId?: string): Promise<void> {
    await firstValueFrom(this.api.approve(id, packageId));
    await this.load(false);
    await this.refreshPendingCount();
  }

  async reject(id: string, reason: string): Promise<void> {
    await firstValueFrom(this.api.reject(id, reason));
    await this.load(false);
    await this.refreshPendingCount();
  }

  async withdraw(id: string): Promise<void> {
    await firstValueFrom(this.api.withdraw(id));
    await this.load(true);
  }
}
