import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';

import { UiButtonComponent, UiCardComponent, UiDataTableColumn, UiDataTableComponent, UiEmptyStateComponent, UiFilterBarComponent, UiPaginationComponent, UiDrawerService } from '@shared/ui';
import { PackagesStore } from '../store/packages.store';
import { PackageListItem } from '../api/packages.api';
import { PackageFormDrawerComponent } from '../components/package-form-drawer.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-property-packages',
  imports: [UiButtonComponent, UiCardComponent, UiDataTableComponent, UiEmptyStateComponent, UiFilterBarComponent, UiPaginationComponent],
  templateUrl: './property-packages.component.html',
  styleUrl: './property-packages.component.css',
})
export class PropertyPackagesComponent {
  readonly propertyId = input.required<string>();
  readonly store = inject(PackagesStore);
  private readonly drawer = inject(UiDrawerService);
  readonly columns: UiDataTableColumn<PackageListItem>[] = [
    { key: 'name', label: 'Package', sortable: true },
    { key: 'monthlyRentLabel', label: 'Monthly rent', align: 'right', sortable: true },
    { key: 'depositLabel', label: 'Deposit', align: 'right', sortable: true },
    { key: 'usedByBeds', label: 'Used by beds', align: 'right' },
    { key: 'gstApplicable', label: 'GST' },
    { key: 'status', label: 'Status' },
  ];

  constructor() {
    effect(() => {
      const propertyId = this.propertyId();
      if (propertyId) void this.store.load(propertyId);
    });
  }

  openCreate(): void { this.store.beginCreate(); this.drawer.open(PackageFormDrawerComponent); }
  openEdit(item: PackageListItem): void { this.store.beginEdit(item); this.drawer.open(PackageFormDrawerComponent); }
  search(value: string): void { this.store.setSearch(value); }
  setPage(page: number): void { this.store.setPage(page); }
  setPageSize(pageSize: number): void { this.store.setPageSize(pageSize); }
  clearFilters(): void { this.store.clearFilters(); }
  archive(item: PackageListItem): void { void this.store.setStatus(item.id, item.status === 'active' ? 'archived' : 'active'); }
  gstLabel(item: PackageListItem): string { return item.gstApplicable ? 'Yes' : 'No'; }
}
