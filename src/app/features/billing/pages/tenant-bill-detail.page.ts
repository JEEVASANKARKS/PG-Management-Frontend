import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';

import { formatInr } from '@core/utils';
import { TplDetailPageComponent } from '@shared/templates';
import { UiButtonComponent, UiCardComponent, UiKeyValueComponent, UiKeyValue } from '@shared/ui';
import { BillingStore } from '../store/billing.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tenant-bill-detail-page',
  imports: [TplDetailPageComponent, UiButtonComponent, UiCardComponent, UiKeyValueComponent],
  templateUrl: './tenant-bill-detail.page.html',
  styleUrl: './tenant-bill-detail.page.css',
})
export class TenantBillDetailPageComponent {
  readonly billId = input.required<string>();
  readonly store = inject(BillingStore);

  constructor() {
    effect(() => {
      const billId = this.billId();
      if (billId) void this.store.loadTenantDetail(billId);
    });
  }

  money(amount: number): string { return formatInr(amount); }
  invoiceKeyValues(): UiKeyValue[] {
    const detail = this.store.detail();
    if (!detail) return [];
    return [
      { label: 'Bill', value: detail.bill.id },
      { label: 'Period', value: detail.bill.period },
      { label: 'Due date', value: detail.bill.dueDate },
      { label: 'Status', value: detail.bill.status },
    ];
  }

  downloadInvoice(): void {
    const detail = this.store.detail();
    if (!detail) return;
    const lineRows = detail.lines.map((line) => `<tr><td>${line.label}</td><td style="text-align:right">${this.money(line.amount)}</td></tr>`).join('');
    const paymentRows = detail.payments.map((payment) => `<tr><td>${payment.paidAt}</td><td>${payment.method}</td><td style="text-align:right">${this.money(payment.amount)}</td></tr>`).join('');
    const html = `<!doctype html><html><head><title>Invoice ${detail.bill.id}</title><style>@media print{body{font-family:Inter,Arial,sans-serif;margin:24px}}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left}</style></head><body><h1>Invoice ${detail.bill.id}</h1><p>${detail.bill.tenantName} · ${detail.bill.propertyName}</p><table><thead><tr><th>Line item</th><th>Amount</th></tr></thead><tbody>${lineRows}</tbody><tfoot><tr><th>Total</th><th style="text-align:right">${this.money(detail.bill.total)}</th></tr></tfoot></table><h2>Payments</h2><table><thead><tr><th>Date</th><th>Method</th><th>Amount</th></tr></thead><tbody>${paymentRows || '<tr><td colspan="3">No payments</td></tr>'}</tbody></table></body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${detail.bill.id}.html`;
    link.click();
    URL.revokeObjectURL(url);
  }

  printInvoice(): void { window.print(); }
}
