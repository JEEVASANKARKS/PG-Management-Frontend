import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { AuthService } from '@core/auth';
import { FeatureKey, Property } from '@core/models';
import { PropertiesApi } from '../api/properties.api';
import { PropertyFormValue, PropertyListItem } from '../models/property-list-item';

@Injectable({ providedIn: 'root' })
export class PropertiesStore {
  private readonly api = inject(PropertiesApi);
  private readonly auth = inject(AuthService);
  private readonly state = signal<{ data: PropertyListItem[]; loading: boolean; error: string | null; total: number; query: ListQuery }>({
    data: [], loading: false, error: null, total: 0, query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
  });
  readonly editing = signal<PropertyListItem | null>(null);
  readonly data = computed(() => this.state().data);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);
  readonly isAdmin = computed(() => this.auth.user()?.role === 'admin');
  readonly detail = signal<PropertyListItem | null>(null);
  readonly detailLoading = signal(false);
  readonly managers = signal<{ id: string; name: string; email: string }[]>([]);

  async loadDetail(id: string): Promise<void> {
    this.detailLoading.set(true);
    try {
      const property = await firstValueFrom(this.api.get(id));
      this.detail.set(property as unknown as PropertyListItem);
      const users = await firstValueFrom(this.api.managers());
      this.managers.set(users);
    } catch {
      this.detail.set(null);
      this.state.update((state) => ({ ...state, error: 'Could not load the property.' }));
    } finally {
      this.detailLoading.set(false);
    }
  }

  async setFeature(feature: FeatureKey, enabled: boolean): Promise<void> {
    const property = this.detail();
    if (!property) return;
    const updated = await firstValueFrom(this.api.setFeature(property.id, feature, enabled));
    this.detail.set({ ...property, features: updated.features });
  }

  async assignManager(managerId: string): Promise<void> {
    const property = this.detail();
    if (!property) return;
    await firstValueFrom(this.api.assignManager(property.id, managerId));
    await this.loadDetail(property.id);
  }

  async unassignManager(managerId: string): Promise<void> {
    const property = this.detail();
    if (!property) return;
    await firstValueFrom(this.api.unassignManager(property.id, managerId));
    await this.loadDetail(property.id);
  }

  async load(query: Partial<ListQuery> = {}): Promise<void> {
    const nextQuery = { ...this.state().query, ...query, filters: { ...this.state().query.filters, ...(query.filters ?? {}) } };
    this.state.update((state) => ({ ...state, loading: true, error: null, query: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.list(nextQuery));
      this.state.update((state) => ({
        ...state,
        data: result.data,
        total: result.meta?.total ?? result.data.length,
        loading: false,
      }));
    } catch {
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load properties.' }));
    }
  }

  async save(value: PropertyFormValue): Promise<Property | null> {
    const editing = this.editing();
    try {
      const saved = editing
        ? await firstValueFrom(this.api.update(editing.id, value))
        : await firstValueFrom(this.api.create(value));
      this.editing.set(null);
      await this.load();
      return saved;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not save the property.' }));
      return null;
    }
  }

  async setStatus(id: string, status: Property['status']): Promise<void> {
    await firstValueFrom(this.api.setStatus(id, status));
    await this.load();
  }

  setSearch(q: string): void { void this.load({ q, page: 1 }); }
  setPage(page: number): void { void this.load({ page }); }
  setPageSize(pageSize: number): void { void this.load({ page: 1, pageSize }); }
  setFilter(key: string, value: string): void { void this.load({ page: 1, filters: { ...this.state().query.filters, [key]: value } }); }
  clearFilters(): void { void this.load({ page: 1, q: undefined, filters: {} }); }
  beginCreate(): void { this.editing.set(null); }
  beginEdit(property: PropertyListItem): void { this.editing.set(property); }
}
