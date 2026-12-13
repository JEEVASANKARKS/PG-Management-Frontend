import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';

import { PropertyContextService } from '@core/context';
import { FeatureAccessService } from '@core/features';
import { formatInr } from '@core/utils';
import { TplListPageComponent } from '@shared/templates';
import {
  ToastService,
  UiButtonComponent,
  UiDataTableColumn,
  UiDataTableComponent,
  UiDrawerService,
  UiEmptyStateComponent,
  UiFilterBarComponent,
  UiPaginationComponent,
  UiStatCardComponent,
} from '@shared/ui';
import { ExpenseDrawerComponent } from '../components/expense-drawer.component';
import { ExpenseListItem } from '../models/expenses.model';
import { ExpensesStore } from '../store/expenses.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-expenses-page',
  imports: [
    TplListPageComponent,
    UiButtonComponent,
    UiDataTableComponent,
    UiEmptyStateComponent,
    UiFilterBarComponent,
    UiPaginationComponent,
    UiStatCardComponent,
  ],
  templateUrl: './expenses.page.html',
  styleUrl: './expenses.page.css',
})
export class ExpensesPageComponent {
  readonly store = inject(ExpensesStore);
  private readonly context = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly drawers = inject(UiDrawerService);
  private readonly toasts = inject(ToastService);
  private readonly document = inject(DOCUMENT);

  readonly expensesEnabled = computed(() => this.features.isEnabledInContext('expenses'));
  readonly isEmpty = computed(() => !this.store.loading() && !this.store.error() && this.store.items().length === 0);

  readonly columns: UiDataTableColumn<ExpenseListItem>[] = [
    { key: 'dateLabel', label: 'Date', sortable: true },
    { key: 'propertyName', label: 'Property', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'vendor', label: 'Vendor' },
    { key: 'formattedAmount', label: 'Amount', align: 'right' },
  ];

  constructor() {
    effect(() => {
      const propertyId = this.context.activeContext();
      if (!this.features.isEnabledInContext('expenses')) return;
      untracked(() => {
        void this.store.load({ propertyId, page: 1 });
      });
    });
  }

  reload(): void {
    if (!this.expensesEnabled()) return;
    void this.store.load({ propertyId: this.context.activeContext() });
  }

  money(amount: number): string {
    return formatInr(amount);
  }

  search(q: string): void {
    void this.store.load({ q, page: 1 });
  }

  setCategory(event: Event): void {
    const category = (event.target as HTMLSelectElement).value;
    const current = { ...this.store.query().filters };
    if (category) current['category'] = category;
    else delete current['category'];
    void this.store.load({ page: 1, filters: current });
  }

  setPeriod(event: Event): void {
    const period = (event.target as HTMLInputElement).value;
    const current = { ...this.store.query().filters };
    if (period) current['period'] = period;
    else delete current['period'];
    void this.store.load({ page: 1, filters: current });
  }

  clearFilters(): void {
    void this.store.load({ page: 1, q: undefined, filters: {} });
  }

  setPage(page: number): void {
    void this.store.load({ page });
  }

  openCreate(): void {
    this.drawers.open(ExpenseDrawerComponent);
  }

  async exportCsv(): Promise<void> {
    try {
      const { csv, fileName } = await this.store.exportCsv();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = this.document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
      this.toasts.show(`Exported ${fileName}.`, 'success');
    } catch {
      this.toasts.show('Could not export expenses CSV.', 'error');
    }
  }
}
