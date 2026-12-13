import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { formatInr } from '@core/utils';
import { TplListPageComponent } from '@shared/templates';
import { BillingStore } from '../store/billing.store';
import { BillingListItem } from '../models/billing-list-item';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tenant-bills-page',
  imports: [RouterLink, TplListPageComponent],
  templateUrl: './tenant-bills.page.html',
  styleUrl: './tenant-bills.page.css',
})
export class TenantBillsPageComponent {
  readonly store = inject(BillingStore);
  constructor() { void this.store.loadTenant(); }
  money(amount: number): string { return formatInr(amount); }
  outstanding(bill: BillingListItem): number { return Math.max(0, bill.total - bill.paid); }
}
