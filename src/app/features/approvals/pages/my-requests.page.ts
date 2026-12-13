import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ChangeRequest } from '@core/models';
import { TplListPageComponent } from '@shared/templates';
import { UiButtonComponent, UiDataTableColumn, UiDataTableComponent, UiPaginationComponent } from '@shared/ui';
import { ApprovalsStore } from '../store/approvals.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-my-requests-page',
  imports: [TplListPageComponent, UiButtonComponent, UiDataTableComponent, UiPaginationComponent],
  templateUrl: './my-requests.page.html',
  styleUrl: './my-requests.page.css',
})
export class MyRequestsPageComponent {
  readonly store = inject(ApprovalsStore);
  readonly columns: UiDataTableColumn<ChangeRequest>[] = [
    { key: 'type', label: 'Request', sortable: true },
    { key: 'propertyId', label: 'Property' },
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Created', sortable: true },
  ];

  constructor() { void this.store.load(true); }
  withdraw(request: ChangeRequest): void { if (request.status === 'pending') void this.store.withdraw(request.id); }
  statusTone(status: string): 'neutral' | 'brand' | 'success' | 'warning' | 'danger' {
    if (status === 'approved') return 'success';
    if (status === 'rejected') return 'danger';
    if (status === 'withdrawn') return 'neutral';
    return 'warning';
  }
}
