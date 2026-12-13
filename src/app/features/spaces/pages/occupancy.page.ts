import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';

import { PropertyContextService } from '@core/context';
import { ROOM_TYPE_VALUES, RoomType } from '@core/models';
import { TplOccupancyPageComponent } from '@shared/templates';
import { UiButtonComponent, UiDrawerService } from '@shared/ui';
import { BedDetailComponent } from '../components/bed-detail.component';
import { SpacesStore } from '../store/spaces.store';
import { OccupancyBed } from '../models/spaces.models';
import { SpaceFormDrawerComponent } from '../components/space-form-drawer.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-occupancy-page',
  imports: [TplOccupancyPageComponent, UiButtonComponent],
  templateUrl: './occupancy.page.html',
  styleUrl: './occupancy.page.css',
})
export class OccupancyPageComponent {
  readonly propertyId = input<string>();
  readonly store = inject(SpacesStore);
  readonly context = inject(PropertyContextService);
  private readonly drawer = inject(UiDrawerService);
  readonly roomTypes: RoomType[] = [...ROOM_TYPE_VALUES];
  readonly collapsedFloors = signal<Set<string>>(new Set());

  readonly selectedPropertyId = computed(() => this.propertyId()
    ?? (this.context.activeContext() === 'all' ? this.context.accessibleProperties()[0]?.id ?? '' : this.context.activeContext()));

  constructor() {
    effect(() => {
      const propertyId = this.selectedPropertyId();
      if (propertyId) void this.store.load(propertyId);
    });
  }

  setProperty(event: Event): void {
    const propertyId = (event.target as HTMLSelectElement).value;
    if (propertyId) void this.store.load(propertyId);
  }

  setFilter(key: string, event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.store.setFilter(key, value);
  }

  tenantSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.store.setFilter('tenant', value);
  }

  toggleFloor(floorId: string): void {
    const collapsed = new Set(this.collapsedFloors());
    if (collapsed.has(floorId)) collapsed.delete(floorId); else collapsed.add(floorId);
    this.collapsedFloors.set(collapsed);
  }

  openBed(bed: OccupancyBed): void {
    this.store.selectBed(bed);
    this.drawer.open(BedDetailComponent);
  }

  clearFilters(): void { this.store.clearFilters(); }
  openAdd(action: 'floor' | 'room' | 'bed'): void {
    this.store.setAction(action);
    this.drawer.open(SpaceFormDrawerComponent);
  }
  statusClass(status: string): string { return `bed-status--${status.replace('_', '-')}`; }
}
