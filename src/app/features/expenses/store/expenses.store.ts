import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { ExpensesApi } from '../api/expenses.api';
import { CreateExpenseValue, ExpenseListItem, ExpenseMonthlySummary } from '../models/expenses.model';

interface ExpensesState {
  items: ExpenseListItem[];
  total: number;
  query: ListQuery;
  monthlySummary: ExpenseMonthlySummary | null;
  categories: string[];
  enabledPropertyNames: string[];
  excludedCount: number;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class ExpensesStore {
  private readonly api = inject(ExpensesApi);
  private reqCounter = 0;

  private readonly state = signal<ExpensesState>({
    items: [],
    total: 0,
    query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
    monthlySummary: null,
    categories: [],
    enabledPropertyNames: [],
    excludedCount: 0,
    loading: false,
    saving: false,
    error: null,
  });

  readonly items = computed(() => this.state().items);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);
  readonly monthlySummary = computed(() => this.state().monthlySummary);
  readonly categories = computed(() => this.state().categories);
  readonly enabledPropertyNames = computed(() => this.state().enabledPropertyNames);
  readonly excludedCount = computed(() => this.state().excludedCount);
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
        monthlySummary: result.monthlySummary,
        categories: result.categories,
        enabledPropertyNames: result.enabledPropertyNames,
        excludedCount: result.excludedCount,
        loading: false,
      }));
    } catch {
      if (reqId !== this.reqCounter) return;
      this.state.update((current) => ({
        ...current,
        items: [],
        monthlySummary: null,
        loading: false,
        error: 'Could not load expenses.',
      }));
    }
  }

  async create(value: CreateExpenseValue): Promise<void> {
    this.state.update((current) => ({ ...current, saving: true }));
    try {
      await firstValueFrom(this.api.create(value));
      this.state.update((current) => ({ ...current, saving: false }));
      await this.load();
    } catch (error) {
      this.state.update((current) => ({ ...current, saving: false }));
      throw error;
    }
  }

  async exportCsv(): Promise<{ csv: string; fileName: string }> {
    return firstValueFrom(this.api.exportCsv(this.state().query));
  }
}
