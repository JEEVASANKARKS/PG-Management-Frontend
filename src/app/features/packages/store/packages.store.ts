import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { Package } from '@core/models';
import { PackageListItem, PackagesApi } from '../api/packages.api';
import { PackageFormValue } from '../models/package.validators';

@Injectable({ providedIn: 'root' })
export class PackagesStore {
  private readonly api = inject(PackagesApi);
  private readonly state = signal<{ propertyId: string; data: PackageListItem[]; loading: boolean; error: string | null; total: number; query: ListQuery }>({
    propertyId: '', data: [], loading: false, error: null, total: 0, query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
  });
  readonly propertyId = computed(() => this.state().propertyId);
  readonly data = computed(() => this.state().data);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);
  readonly editing = signal<PackageListItem | null>(null);

  async load(propertyId: string, query: Partial<ListQuery> = {}): Promise<void> {
    const nextQuery = { ...this.state().query, ...query, filters: { ...this.state().query.filters, ...(query.filters ?? {}) } };
    this.state.update((state) => ({ ...state, propertyId, loading: true, error: null, query: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.list(propertyId, nextQuery));
      this.state.update((state) => ({ ...state, data: result.data, total: result.meta?.total ?? result.data.length, loading: false }));
    } catch {
      this.state.update((state) => ({ ...state, loading: false, error: 'Could not load packages.' }));
    }
  }

  async save(value: PackageFormValue): Promise<Package | null> {
    const propertyId = this.propertyId();
    if (!propertyId) return null;
    try {
      const editing = this.editing();
      const saved = editing
        ? await firstValueFrom(this.api.update(propertyId, editing.id, value))
        : await firstValueFrom(this.api.create(propertyId, value));
      this.editing.set(null);
      await this.load(propertyId);
      return saved;
    } catch {
      this.state.update((state) => ({ ...state, error: 'Could not save the package.' }));
      return null;
    }
  }

  async setStatus(packageId: string, status: Package['status']): Promise<void> {
    await firstValueFrom(this.api.setStatus(this.propertyId(), packageId, status));
    await this.load(this.propertyId());
  }

  beginCreate(): void { this.editing.set(null); }
  beginEdit(item: PackageListItem): void { this.editing.set(item); }
  setSearch(q: string): void { void this.load(this.propertyId(), { q, page: 1 }); }
  setPage(page: number): void { void this.load(this.propertyId(), { page }); }
  setPageSize(pageSize: number): void { void this.load(this.propertyId(), { page: 1, pageSize }); }
  clearFilters(): void { void this.load(this.propertyId(), { page: 1, q: undefined, filters: {} }); }
}
