import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { AnnouncementsApi } from '../api/announcements.api';
import { AnnouncementFormValue, AnnouncementListItem } from '../models/announcements.model';

interface AnnouncementsState {
  items: AnnouncementListItem[];
  total: number;
  query: ListQuery;
  enabledPropertyNames: string[];
  excludedCount: number;
  editing: AnnouncementListItem | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class AnnouncementsStore {
  private readonly api = inject(AnnouncementsApi);
  private reqCounter = 0;

  private readonly state = signal<AnnouncementsState>({
    items: [],
    total: 0,
    query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
    enabledPropertyNames: [],
    excludedCount: 0,
    editing: null,
    loading: false,
    saving: false,
    error: null,
  });

  readonly items = computed(() => this.state().items);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);
  readonly enabledPropertyNames = computed(() => this.state().enabledPropertyNames);
  readonly excludedCount = computed(() => this.state().excludedCount);
  readonly editing = computed(() => this.state().editing);
  readonly loading = computed(() => this.state().loading);
  readonly saving = computed(() => this.state().saving);
  readonly error = computed(() => this.state().error);

  async load(query: Partial<ListQuery> = {}): Promise<void> {
    const reqId = ++this.reqCounter;
    const nextQuery: ListQuery = {
      ...this.state().query,
      ...query,
      filters: query.filters !== undefined ? query.filters : this.state().query.filters,
    };
    this.state.update((current) => ({ ...current, loading: true, error: null, query: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.list(nextQuery));
      if (reqId !== this.reqCounter) return;
      this.state.update((current) => ({
        ...current,
        items: result.data,
        total: result.meta?.total ?? result.data.length,
        enabledPropertyNames: result.enabledPropertyNames,
        excludedCount: result.excludedCount,
        loading: false,
      }));
    } catch {
      if (reqId !== this.reqCounter) return;
      this.state.update((current) => ({
        ...current,
        items: [],
        loading: false,
        error: 'Could not load announcements.',
      }));
    }
  }

  startCreate(): void {
    this.state.update((current) => ({ ...current, editing: null }));
  }

  startEdit(item: AnnouncementListItem): void {
    this.state.update((current) => ({ ...current, editing: item }));
  }

  async save(value: AnnouncementFormValue): Promise<void> {
    const editing = this.state().editing;
    this.state.update((current) => ({ ...current, saving: true }));
    try {
      if (editing) {
        await firstValueFrom(this.api.update(editing.id, value));
      } else {
        await firstValueFrom(this.api.create(value));
      }
      this.state.update((current) => ({ ...current, saving: false, editing: null }));
      await this.load();
    } catch (error) {
      this.state.update((current) => ({ ...current, saving: false }));
      throw error;
    }
  }
}
