import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { PropertyContextService } from '@core/context';
import { OverdueTenantRow, PendingApprovalRow, RecentActivityItem } from '@core/models';
import { formatInr } from '@core/utils';
import { TplDashboardPageComponent } from '@shared/templates';
import {
  UiButtonComponent,
  UiCardComponent,
  UiDataTableColumn,
  UiDataTableComponent,
  UiEmptyStateComponent,
  UiErrorStateComponent,
  UiSkeletonComponent,
  UiSparklineComponent,
  UiStatCardComponent,
} from '@shared/ui';
import { AdminDashboardChartsComponent } from '../components/admin-dashboard-charts.component';
import { AdminDashboardStore } from '../store/admin-dashboard.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin-dashboard-page',
  imports: [
    RouterLink,
    TplDashboardPageComponent,
    UiButtonComponent,
    UiCardComponent,
    UiDataTableComponent,
    UiEmptyStateComponent,
    UiErrorStateComponent,
    UiSkeletonComponent,
    UiSparklineComponent,
    UiStatCardComponent,
    AdminDashboardChartsComponent,
  ],
  templateUrl: './admin-dashboard.page.html',
  styleUrl: './admin-dashboard.page.css',
})
export class AdminDashboardPageComponent {
  readonly store = inject(AdminDashboardStore);
  private readonly propertyContext = inject(PropertyContextService);
  private readonly router = inject(Router);

  readonly scopeLabel = computed(() => {
    const contextId = this.propertyContext.activeContext();
    if (contextId === 'all') return 'All properties';
    return this.propertyContext.accessibleProperties().find((item) => item.id === contextId)?.name ?? contextId;
  });

  readonly approvalColumns: UiDataTableColumn<PendingApprovalRow>[] = [
    { key: 'typeLabel', label: 'Request', sortable: true },
    { key: 'propertyName', label: 'Property', sortable: true },
    { key: 'requestedByName', label: 'Requested by' },
    { key: 'summary', label: 'Details' },
  ];

  readonly overdueColumns: UiDataTableColumn<OverdueTenantRow>[] = [
    { key: 'tenantName', label: 'Tenant', sortable: true },
    { key: 'propertyName', label: 'Property', sortable: true },
    { key: 'period', label: 'Period', sortable: true },
    { key: 'overdueDays', label: 'Days past due', align: 'right', sortable: true },
    { key: 'formattedBalance', label: 'Balance', align: 'right' },
  ];

  readonly activityColumns: UiDataTableColumn<RecentActivityItem>[] = [
    { key: 'relativeAt', label: 'When' },
    { key: 'actorName', label: 'Actor', sortable: true },
    { key: 'action', label: 'Action', sortable: true },
    { key: 'summary', label: 'Summary' },
  ];

  constructor() {
    effect(() => {
      const propertyId = this.propertyContext.activeContext();
      void this.store.load(propertyId);
    });
  }

  reload(): void {
    void this.store.load(this.propertyContext.activeContext());
  }

  money(amount: number): string {
    return formatInr(amount);
  }

  reviewApproval(row: PendingApprovalRow): void {
    void this.router.navigate(['/admin/approvals'], { queryParams: { requestId: row.id } });
  }

  viewOverdueTenant(row: OverdueTenantRow): void {
    void this.router.navigate(['/admin/tenants', row.tenantId, 'billing']);
  }
}
