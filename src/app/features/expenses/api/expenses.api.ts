import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery, buildListParams } from '@core/http';
import { Expense } from '@core/models';
import { CreateExpenseValue, ExpenseListItem, ExpenseMonthlySummary } from '../models/expenses.model';

export interface ExpensesListResult {
  data: ExpenseListItem[];
  meta?: ListMeta;
  monthlySummary: ExpenseMonthlySummary;
  categories: string[];
  enabledPropertyNames: string[];
  excludedCount: number;
}

@Injectable({ providedIn: 'root' })
export class ExpensesApi {
  private readonly http = inject(HttpClient);

  list(query: Partial<ListQuery>): Observable<ExpensesListResult> {
    const params = buildListParams(query);
    return this.http
      .get<
        ApiResponse<ExpenseListItem[]> & {
          monthlySummary?: ExpenseMonthlySummary;
          categories?: string[];
          enabledPropertyNames?: string[];
          excludedCount?: number;
        }
      >('/api/v1/expenses', { params })
      .pipe(
        map((response) => ({
          data: response.data,
          meta: response.meta,
          monthlySummary: response.monthlySummary ?? { period: '', collections: 0, expenses: 0, net: 0 },
          categories: response.categories ?? [],
          enabledPropertyNames: response.enabledPropertyNames ?? [],
          excludedCount: response.excludedCount ?? 0,
        })),
      );
  }

  create(value: CreateExpenseValue): Observable<Expense> {
    return this.http
      .post<ApiResponse<Expense>>('/api/v1/expenses', value)
      .pipe(map((response) => response.data));
  }

  exportCsv(query: Partial<ListQuery>): Observable<{ csv: string; fileName: string }> {
    const params = buildListParams(query);
    return this.http
      .get<ApiResponse<{ csv: string; fileName: string }>>('/api/v1/expenses/export', { params })
      .pipe(map((response) => response.data));
  }
}
