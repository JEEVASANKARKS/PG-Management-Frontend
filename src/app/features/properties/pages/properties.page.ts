import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { AuthService } from '@core/auth';
import { FeatureKey, PROPERTY_STATUS_VALUES, PROPERTY_STATUS_LABELS, PROPERTY_TYPE_VALUES, PROPERTY_TYPE_LABELS } from '@core/models';
import { UiButtonComponent, UiDataTableColumn, UiDataTableComponent, UiFilterBarComponent, UiPaginationComponent, UiDrawerService } from '@shared/ui';
import { TplListPageComponent } from '@shared/templates';
import { PropertiesStore } from '../store/properties.store';
import { PropertyListItem } from '../models/property-list-item';
import { PropertyFormDrawerComponent } from '../components/property-form-drawer.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-properties-page',
  imports: [TplListPageComponent, UiButtonComponent, UiDataTableComponent, UiFilterBarComponent, UiPaginationComponent],
  templateUrl: './properties.page.html',
  styleUrl: './properties.page.css',
})
export class PropertiesPageComponent {
  readonly store = inject(PropertiesStore);
  readonly auth = inject(AuthService);
  private readonly drawer = inject(UiDrawerService);
  readonly statusValues = PROPERTY_STATUS_VALUES;
  readonly statusLabels = PROPERTY_STATUS_LABELS;
  readonly typeValues = PROPERTY_TYPE_VALUES;
  readonly typeLabels = PROPERTY_TYPE_LABELS;
  readonly featureOptions: FeatureKey[] = ['mess', 'visitors', 'announcements', 'expenses', 'reports', 'audit'];
  readonly cities = computed(() => [...new Set(this.store.data().map((property) => property.address.city))].sort());
  readonly columns: UiDataTableColumn<PropertyListItem>[] = [
    { key: 'name', label: 'Property', sortable: true },
    { key: 'city', label: 'City', sortable: true },
    { key: 'type', label: 'Type' },
    { key: 'floors', label: 'Floors' },
    { key: 'rooms', label: 'Rooms' },
    { key: 'beds', label: 'Beds' },
    { key: 'occupancyPercent', label: 'Occupancy', align: 'right' },
    { key: 'managerNames', label: 'Managers' },
    { key: 'status', label: 'Status' },
  ];

  constructor() {
    void this.store.load();
  }

  openCreate(): void {
    this.store.beginCreate();
    this.drawer.open(PropertyFormDrawerComponent);
  }

  edit(property: PropertyListItem): void {
    this.store.beginEdit(property);
    this.drawer.open(PropertyFormDrawerComponent);
  }

  search(value: string): void { this.store.setSearch(value); }
  setPage(page: number): void { this.store.setPage(page); }
  setPageSize(pageSize: number): void { this.store.setPageSize(pageSize); }
  setFilter(key: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.store.setFilter(key, value);
  }
  clearFilters(): void { this.store.clearFilters(); }
  cityLabel(property: PropertyListItem): string { return property.address.city; }
  occupancyLabel(property: PropertyListItem): string { return `${property.occupancyPercent}%`; }
  managerLabel(property: PropertyListItem): string { return property.managerNames.join(', ') || 'Unassigned'; }
  statusTone(status: string): 'neutral' | 'brand' | 'success' | 'warning' | 'danger' {
    if (status === 'active') return 'success';
    if (status === 'draft') return 'warning';
    if (status === 'inactive') return 'danger';
    return 'neutral';
  }
}
