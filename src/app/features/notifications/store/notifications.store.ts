import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { Notification } from '@core/models';
import { NotificationsApi } from '../api/notifications.api';

@Injectable({ providedIn: 'root' })
export class NotificationsStore {
  private readonly api = inject(NotificationsApi);
  private readonly state = signal<{ data: Notification[]; latest: Notification[]; loading: boolean; error: string | null; total: number; query: ListQuery }>({
    data: [], latest: [], loading: false, error: null, total: 0, query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
  });
  readonly data = computed(() => this.state().data);
  readonly latest = computed(() => this.state().latest);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);
  readonly unreadCount = computed(() => this.state().latest.filter((item) => !item.readAt).length);

  async load(query: Partial<ListQuery> = {}): Promise<void> {
    const nextQuery = { ...this.state().query, ...query, filters: { ...this.state().query.filters, ...(query.filters ?? {}) } };
    this.state.update((state) => ({ ...state, loading: true, error: null, query: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.list(nextQuery));
      this.state.update((state) => ({ ...state, data: result.data, total: result.meta?.total ?? result.data.length, loading: false }));
    } catch {
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load notifications.' }));
    }
  }

  async refreshLatest(): Promise<void> {
    try {
      const latest = await firstValueFrom(this.api.latest(10));
      this.state.update((state) => ({ ...state, latest }));
    } catch {
      this.state.update((state) => ({ ...state, latest: [] }));
    }
  }

  async markRead(id: string): Promise<void> {
    await firstValueFrom(this.api.markRead(id));
    await this.refreshLatest();
    await this.load();
  }

  async markAllRead(): Promise<void> {
    await firstValueFrom(this.api.markAllRead());
    await this.refreshLatest();
    await this.load();
  }

  setFilter(key: string, value: string): void { void this.load({ page: 1, filters: { ...this.state().query.filters, [key]: value } }); }
  setPage(page: number): void { void this.load({ page }); }
  clearFilters(): void { void this.load({ page: 1, filters: {} }); }
}
