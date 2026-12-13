import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { PropertyContextService } from '@core/context';
import { FeatureAccessService } from '@core/features';
import {
  ManagerComplaintRow,
  ManagerPendingKycRow,
  ManagerUpcomingDueRow,
  ManagerVisitorRow,
  PendingApprovalRow,
} from '@core/models';
import { formatInr } from '@core/utils';
import { TplDashboardPageComponent } from '@shared/templates';
import {
  UiButtonComponent,
  UiCardComponent,
  UiDataTableColumn,
  UiDataTableComponent,
  UiEmptyStateComponent,
  UiErrorStateComponent,
  UiOccupancyBarComponent,
  UiSkeletonComponent,
  UiStatCardComponent,
} from '@shared/ui';
import { ManagerDashboardStore } from '../store/manager-dashboard.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-manager-dashboard-page',
  imports: [
    RouterLink,
    TplDashboardPageComponent,
    UiButtonComponent,
    UiCardComponent,
    UiDataTableComponent,
    UiEmptyStateComponent,
    UiErrorStateComponent,
    UiOccupancyBarComponent,
    UiSkeletonComponent,
    UiStatCardComponent,
  ],
  templateUrl: './manager-dashboard.page.html',
  styleUrl: './manager-dashboard.page.css',
})
export class ManagerDashboardPageComponent {
  readonly store = inject(ManagerDashboardStore);
  private readonly propertyContext = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly router = inject(Router);

  readonly visitorsEnabled = computed(
    () => this.features.isEnabledInContext('visitors') && this.store.visitorsEnabled(),
  );

  readonly scopeLabel = computed(() => {
    const contextId = this.propertyContext.activeContext();
    if (contextId === 'all') return 'All assigned properties';
    return this.propertyContext.accessibleProperties().find((item) => item.id === contextId)?.name ?? contextId;
  });

  readonly complaintColumns: UiDataTableColumn<ManagerComplaintRow>[] = [
    { key: 'title', label: 'Issue', sortable: true },
    { key: 'tenantName', label: 'Tenant', sortable: true },
    { key: 'propertyName', label: 'Property' },
    { key: 'priority', label: 'Priority' },
    { key: 'status', label: 'Status' },
  ];

  readonly kycColumns: UiDataTableColumn<ManagerPendingKycRow>[] = [
    { key: 'fullName', label: 'Tenant', sortable: true },
    { key: 'propertyName', label: 'Property' },
    { key: 'phone', label: 'Phone' },
    { key: 'kycStatus', label: 'KYC' },
  ];

  readonly requestColumns: UiDataTableColumn<PendingApprovalRow>[] = [
    { key: 'typeLabel', label: 'Request' },
    { key: 'propertyName', label: 'Property' },
    { key: 'summary', label: 'Details' },
  ];

  readonly dueColumns: UiDataTableColumn<ManagerUpcomingDueRow>[] = [
    { key: 'tenantName', label: 'Tenant', sortable: true },
    { key: 'propertyName', label: 'Property' },
    { key: 'period', label: 'Period' },
    { key: 'formattedBalance', label: 'Balance', align: 'right' },
    { key: 'status', label: 'Status' },
  ];

  readonly visitorColumns: UiDataTableColumn<ManagerVisitorRow>[] = [
    { key: 'name', label: 'Visitor', sortable: true },
    { key: 'tenantName', label: 'Visiting' },
    { key: 'purpose', label: 'Purpose' },
    { key: 'status', label: 'Status' },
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

  openComplaint(row: ManagerComplaintRow): void {
    void this.router.navigate(['/manager/complaints', row.id]);
  }

  reviewKyc(row: ManagerPendingKycRow): void {
    void this.router.navigate(['/manager/tenants', row.tenantId, 'kyc']);
  }

  openTenantBilling(row: ManagerUpcomingDueRow): void {
    void this.router.navigate(['/manager/tenants', row.tenantId, 'billing']);
  }
}
