import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { BILL_STATUS_LABELS, BILL_STATUS_VALUES, Period } from '@core/models';
import { formatInr, periodFromDate } from '@core/utils';
import { TplListPageComponent } from '@shared/templates';
import { UiButtonComponent, UiConfirmDialogComponent, UiDataTableColumn, UiDataTableComponent, UiDialogService, UiDrawerService, UiPaginationComponent, UiStatCardComponent, ToastService } from '@shared/ui';
import { BillingStore } from '../store/billing.store';
import { BillingListItem } from '../models/billing-list-item';
import { BillDetailDrawerComponent } from '../components/bill-detail-drawer.component';
import { ElectricityEntryComponent } from '../components/electricity-entry.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-billing-page',
  imports: [TplListPageComponent, UiButtonComponent, UiDataTableComponent, UiPaginationComponent, UiStatCardComponent],
  templateUrl: './billing.page.html',
  styleUrl: './billing.page.css',
})
export class BillingPageComponent {
  readonly store = inject(BillingStore);
  private readonly dialogs = inject(UiDialogService);
  private readonly drawers = inject(UiDrawerService);
  private readonly toasts = inject(ToastService);
  readonly period = signal<Period>(periodFromDate(new Date()));
  readonly statuses = BILL_STATUS_VALUES;
  readonly statusLabels = BILL_STATUS_LABELS;
  readonly columns: UiDataTableColumn<BillingListItem>[] = [
    { key: 'tenantName', label: 'Tenant', sortable: true },
    { key: 'propertyName', label: 'Property', sortable: true },
    { key: 'period', label: 'Period', sortable: true },
    { key: 'total', label: 'Total', align: 'right', sortable: true },
    { key: 'paid', label: 'Paid', align: 'right' },
    { key: 'status', label: 'Status' },
  ];

  constructor() { void this.store.load({ filters: { period: this.period() } }); }

  setPeriod(event: Event): void {
    const period = (event.target as HTMLInputElement).value;
    this.period.set(period as Period);
    this.store.setPeriod(period);
  }
  setStatus(event: Event): void { this.store.setFilter('status', (event.target as HTMLSelectElement).value); }
  setPage(page: number): void { this.store.setPage(page); }
  search(event: Event): void { this.store.setSearch((event.target as HTMLInputElement).value); }
  clearFilters(): void { this.store.clearFilters(); }
  money(amount: number): string { return formatInr(amount); }

  openDetail(bill: BillingListItem): void {
    void this.store.loadDetail(bill.id).then(() => this.drawers.open(BillDetailDrawerComponent));
  }

  generate(): void {
    const ref = this.dialogs.open(UiConfirmDialogComponent, {
      data: { title: 'Generate bills?', message: `Generate bills for ${this.period()}. Existing bills are not duplicated.`, confirmLabel: 'Generate' },
    });
    ref.closed.subscribe((confirmed) => {
      if (confirmed === true) void this.store.generate(this.period()).then(() => this.toasts.show(`Bills generated for ${this.period()}.`, 'success'));
    });
  }

  openElectricity(): void { this.drawers.open(ElectricityEntryComponent); }
}
