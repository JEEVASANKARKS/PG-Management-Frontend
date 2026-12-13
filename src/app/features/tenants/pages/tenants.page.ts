import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '@core/auth';
import { KYC_STATUS_LABELS, KYC_STATUS_VALUES, TENANT_STATUS_LABELS, TENANT_STATUS_VALUES } from '@core/models';
import { formatInr } from '@core/utils';
import { TplListPageComponent } from '@shared/templates';
import { UiButtonComponent, UiDataTableColumn, UiDataTableComponent, UiFilterBarComponent, UiPaginationComponent } from '@shared/ui';
import { TenantListItem } from '../models/tenant-list-item';
import { TenantsStore } from '../store/tenants.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tenants-page',
  imports: [RouterLink, TplListPageComponent, UiButtonComponent, UiDataTableComponent, UiFilterBarComponent, UiPaginationComponent],
  templateUrl: './tenants.page.html',
  styleUrl: './tenants.page.css',
})
export class TenantsPageComponent {
  readonly store = inject(TenantsStore);
  readonly auth = inject(AuthService);
  readonly router = inject(Router);
  readonly tenantStatuses = TENANT_STATUS_VALUES;
  readonly tenantStatusLabels = TENANT_STATUS_LABELS;
  readonly kycStatuses = KYC_STATUS_VALUES;
  readonly kycStatusLabels = KYC_STATUS_LABELS;
  readonly columns: UiDataTableColumn<TenantListItem>[] = [
    { key: 'fullName', label: 'Tenant', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'propertyName', label: 'Property', sortable: true },
    { key: 'roomName', label: 'Room / bed' },
    { key: 'kycStatus', label: 'KYC' },
    { key: 'status', label: 'Stay' },
    { key: 'duesAmount', label: 'Dues', align: 'right' },
  ];
  readonly properties = computed(() => {
    const seen = new Set<string>();
    return this.store.data()
      .filter((tenant) => tenant.propertyId && !seen.has(tenant.propertyId) && seen.add(tenant.propertyId))
      .map((tenant) => ({ id: tenant.propertyId, name: tenant.propertyName }))
      .sort((left, right) => left.name.localeCompare(right.name));
  });

  constructor() { void this.store.load({ pageSize: 10 }); }
  search(value: string): void { this.store.setSearch(value); }
  setPage(page: number): void { this.store.setPage(page); }
  setFilter(key: string, event: Event): void { this.store.setFilter(key, (event.target as HTMLSelectElement).value); }
  clearFilters(): void { this.store.clearFilters(); }
  viewTenant(item: TenantListItem): void { void this.router.navigate(['/', this.auth.user()?.role ?? 'admin', 'tenants', item.id]); }
  roomLabel(item: TenantListItem): string { return [item.roomName, item.bedLabel].filter(Boolean).join(' / ') || 'Unassigned'; }
  duesLabel(item: TenantListItem): string { return item.duesBadge === 'none' ? 'Clear' : formatInr(item.duesAmount); }
}
