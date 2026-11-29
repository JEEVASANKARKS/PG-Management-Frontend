import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { Bed, BedStatus, Property, Room, RoomType, Tenant } from '../../models/admin.models';

interface BedConfiguration {
  id?: string;
  label: string;
  monthlyRent: number;
  ebIncluded: boolean;
}

@Component({
  selector: 'app-space-management',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './space-management.component.html'
})
export class SpaceManagementComponent {
  readonly state = inject(AdminStateService);
  readonly selectedPropertyId = signal('property-1');
  readonly selectedFloor = signal('All');
  readonly selectedBed = signal<Bed | null>(null);
  readonly bedLabel = signal('');
  readonly bedRent = signal(0);
  readonly bedEbIncluded = signal(false);
  readonly bedStatus = signal<BedStatus>('Available');
  readonly bedTenantSearch = signal('');
  readonly bedTenantId = signal('');

  isRoomModalOpen = false;
  isBedModalOpen = false;
  editingRoom: Room | null = null;
  roomError = '';
  roomFloor = 1;
  roomNumber = '';
  roomSharing: RoomType = 'Double';
  bedConfigurations: BedConfiguration[] = [];
  batch = { floorStart: 1, floorEnd: 1, roomsPerFloor: 2, bedsPerRoom: 2, rent: 13500, packageName: 'Package 1 · Rent + EB separate', ebIncluded: false };

  readonly selectedProperty = computed(() => this.state.properties().find((property) => property.id === this.selectedPropertyId()));
  readonly floors = computed(() => {
    const floorNumbers = this.state.rooms()
      .filter((room) => room.propertyId === this.selectedPropertyId())
      .map((room) => room.floor);
    const maxFloor = Math.max(this.selectedProperty()?.floors ?? 0, ...floorNumbers, 0);
    return Array.from({ length: maxFloor }, (_, index) => index + 1);
  });
  readonly floorGroups = computed(() => {
    const rooms = this.roomsForProperty();
    const floorNumbers = this.selectedFloor() === 'All' ? this.floors() : [Number(this.selectedFloor())];
    return floorNumbers.map((floor) => ({
      floor,
      rooms: rooms.filter((room) => room.floor === floor)
        .sort((first, second) => first.number.localeCompare(second.number, undefined, { numeric: true }))
    })).filter((group) => group.rooms.length > 0);
  });
  readonly assignableTenants = computed(() => {
    const propertyId = this.selectedPropertyId();
    return this.state.tenants().filter((tenant) => {
      if (tenant.propertyId !== propertyId || tenant.status !== 'Active') return false;
      const currentBed = this.state.beds().find((bed) => bed.propertyId === propertyId && bed.status === 'Occupied' && bed.tenantName === tenant.name);
      return !currentBed || currentBed.id === this.selectedBed()?.id;
    });
  });
  readonly projectedRooms = computed(() => Math.max(0, this.batch.floorEnd - this.batch.floorStart + 1) * Math.max(0, this.batch.roomsPerFloor));
  readonly projectedBeds = computed(() => this.projectedRooms() * Math.max(0, this.batch.bedsPerRoom));

  roomsForProperty(): Room[] {
    return this.state.rooms().filter((room) =>
      room.propertyId === this.selectedPropertyId() &&
      (this.selectedFloor() === 'All' || String(room.floor) === this.selectedFloor()));
  }

  bedsForRoom(room: Room): Bed[] {
    return this.state.beds()
      .filter((bed) => bed.propertyId === room.propertyId && bed.roomNumber === room.number)
      .sort((first, second) => first.label.localeCompare(second.label, undefined, { numeric: true }));
  }

  roomCapacity(room: Room): number {
    return this.bedsForRoom(room).length;
  }

  roomIncome(room: Room): number {
    return this.bedsForRoom(room).reduce((total, bed) => total + (bed.monthlyRent ?? room.rent), 0);
  }

  configuredRoomIncome(): number {
    return this.bedConfigurations.reduce((total, bed) => total + Number(bed.monthlyRent || 0), 0);
  }

  statusClasses(status: BedStatus): string {
    if (status === 'Available') return 'bg-emerald-50 text-emerald-700';
    if (status === 'Occupied') return 'bg-brand-50 text-brand-700';
    if (status === 'Notice') return 'bg-rose-50 text-rose-700';
    if (status === 'Maintenance') return 'bg-amber-50 text-amber-700';
    return 'bg-violet-50 text-violet-700';
  }

  typeClasses(type: RoomType): string {
    if (type === 'Single') return 'bg-violet-50 text-violet-700';
    if (type === 'Double') return 'bg-brand-50 text-brand-700';
    if (type === 'Triple') return 'bg-orange-50 text-orange-700';
    return 'bg-slate-100 text-slate-700';
  }

  addFloor(): void {
    const property = this.selectedProperty();
    if (!property) return;
    try {
      this.state.addPropertyFloor(property.id);
    } catch (error) {
      this.roomError = error instanceof Error ? error.message : 'Unable to add a floor.';
    }
  }

  openBatchModal(): void {
    const property = this.selectedProperty();
    if (!property) return;
    this.editingRoom = null;
    this.roomError = '';
    this.batch = {
      floorStart: 1,
      floorEnd: Math.max(1, property.floors),
      roomsPerFloor: 2,
      bedsPerRoom: 2,
      rent: 13500,
      packageName: 'Package 1 · Rent + EB separate',
      ebIncluded: this.state.features().ebIncluded
    };
    this.isRoomModalOpen = true;
  }

  openEditRoom(room: Room): void {
    this.editingRoom = room;
    this.roomError = '';
    const beds = this.bedsForRoom(room);
    this.roomFloor = room.floor;
    this.roomNumber = room.number;
    this.roomSharing = room.type;
    this.bedConfigurations = beds.map((bed) => ({
      id: bed.id,
      label: bed.label,
      monthlyRent: bed.monthlyRent ?? room.rent,
      ebIncluded: bed.ebIncluded ?? room.ebIncluded ?? this.state.features().ebIncluded
    }));
    this.isRoomModalOpen = true;
  }

  addBedConfiguration(): void {
    const nextIndex = this.bedConfigurations.length;
    this.bedConfigurations = [...this.bedConfigurations, {
      label: String.fromCharCode(65 + (nextIndex % 26)),
      monthlyRent: this.bedConfigurations[0]?.monthlyRent ?? this.editingRoom?.rent ?? 13500,
      ebIncluded: this.bedConfigurations[0]?.ebIncluded ?? this.state.features().ebIncluded
    }];
  }

  removeBedConfiguration(index: number): void {
    this.bedConfigurations = this.bedConfigurations.filter((_, bedIndex) => bedIndex !== index);
  }

  closeRoomModal(): void {
    this.isRoomModalOpen = false;
    this.editingRoom = null;
  }

  saveRoom(): void {
    const property = this.selectedProperty();
    if (!property) return;
    if (this.editingRoom) {
      if (!this.bedConfigurations.length || this.bedConfigurations.some((bed) => !bed.label.trim() || !Number.isFinite(bed.monthlyRent) || bed.monthlyRent <= 0)) {
        this.roomError = 'Add at least one bed and enter a label and valid monthly rent for every bed.';
        return;
      }
      const labels = this.bedConfigurations.map((bed) => bed.label.trim().toLowerCase());
      if (new Set(labels).size !== labels.length) {
        this.roomError = 'Each bed in a room needs a unique label.';
        return;
      }
      const averageRent = Math.round(this.bedConfigurations.reduce((sum, bed) => sum + Number(bed.monthlyRent), 0) / this.bedConfigurations.length);
      const saved = this.state.updateRoom(this.editingRoom.id, {
        number: this.roomNumber.trim(),
        floor: Number(this.roomFloor),
        type: this.roomSharing,
        rent: averageRent,
        totalBeds: this.bedConfigurations.length,
        packageName: this.bedConfigurations.every((bed) => bed.ebIncluded) ? 'EB included · per-bed settings' : 'EB separate / custom · per-bed settings',
        ebIncluded: this.bedConfigurations.every((bed) => bed.ebIncluded)
      });
      if (!saved) {
        this.roomError = 'This room change conflicts with existing assignments or another room number.';
        return;
      }
      const updatedRoom = this.state.rooms().find((room) => room.id === this.editingRoom?.id);
      if (updatedRoom) {
        const beds = this.bedsForRoom(updatedRoom);
        this.bedConfigurations.forEach((config, index) => {
          const bed = beds[index];
          if (bed) this.state.updateBed(bed.id, { label: config.label.trim(), monthlyRent: Number(config.monthlyRent), ebIncluded: config.ebIncluded });
        });
      }
    } else {
      try {
        this.state.addRoomBatch({
          ...this.batch,
          propertyId: property.id,
          propertyName: property.name,
          rent: Number(this.batch.rent),
          floorStart: Number(this.batch.floorStart),
          floorEnd: Number(this.batch.floorEnd),
          roomsPerFloor: Number(this.batch.roomsPerFloor),
          bedsPerRoom: Number(this.batch.bedsPerRoom)
        });
      } catch (error) {
        this.roomError = error instanceof Error ? error.message : 'Unable to create rooms.';
        return;
      }
    }
    this.closeRoomModal();
  }

  openBedEditor(bed: Bed): void {
    this.roomError = '';
    this.selectedBed.set(bed);
    this.bedLabel.set(bed.label);
    this.bedRent.set(bed.monthlyRent ?? this.state.rooms().find((room) => room.propertyId === bed.propertyId && room.number === bed.roomNumber)?.rent ?? 0);
    this.bedEbIncluded.set(bed.ebIncluded ?? this.state.features().ebIncluded);
    this.bedStatus.set(bed.status);
    const tenant = this.assignableTenants().find((item) => item.name === bed.tenantName);
    this.bedTenantId.set(tenant?.id ?? '');
    this.bedTenantSearch.set(tenant?.name ?? '');
    this.isBedModalOpen = true;
  }

  closeBedModal(): void {
    this.isBedModalOpen = false;
    this.selectedBed.set(null);
  }

  tenantSearchOptions(): Tenant[] {
    const query = this.bedTenantSearch().trim().toLowerCase();
    return this.assignableTenants().filter((tenant) =>
      !query || [tenant.name, tenant.email, tenant.phone, tenant.roomNumber, tenant.status]
        .some((value) => value.toLowerCase().includes(query)));
  }

  chooseTenant(value: string): void {
    this.bedTenantSearch.set(value);
    const tenant = this.assignableTenants().find((item) => item.name === value || item.email === value);
    this.bedTenantId.set(tenant?.id ?? '');
  }

  saveBed(): void {
    const bed = this.selectedBed();
    const label = this.bedLabel().trim();
    const rent = Number(this.bedRent());
    if (!bed || !label || !Number.isFinite(rent) || rent <= 0) return;
    if (this.state.beds().some((item) => item.id !== bed.id && item.propertyId === bed.propertyId && item.roomNumber === bed.roomNumber && item.label.toLowerCase() === label.toLowerCase())) {
      this.roomError = `Bed ${label} already exists in room ${bed.roomNumber}.`;
      return;
    }

    const tenant = this.assignableTenants().find((item) => item.id === this.bedTenantId());
    if (this.bedStatus() === 'Occupied' && !tenant && !bed.tenantName) {
      this.roomError = 'Choose a resident from this property before marking the bed occupied.';
      return;
    }
    this.state.updateBed(bed.id, {
      label,
      monthlyRent: rent,
      ebIncluded: this.bedEbIncluded(),
      packageName: this.bedEbIncluded() ? 'Rent + EB included' : 'Rent + EB separate',
      status: this.bedStatus()
    });
    if (this.bedStatus() === 'Occupied') {
      const targetTenant = tenant ?? this.state.tenants().find((item) => item.name === bed.tenantName && item.propertyId === bed.propertyId);
      if (targetTenant && !this.state.assignTenantToBed(bed.id, targetTenant.id)) {
        this.roomError = 'Unable to assign this resident to the selected bed.';
        return;
      }
    } else if (this.bedStatus() === 'Available') {
      this.state.assignTenantToBed(bed.id, null);
    }
    this.closeBedModal();
  }

  readonly bedStatuses: BedStatus[] = ['Available', 'Occupied', 'Notice', 'Maintenance', 'Reserved'];
  readonly roomTypes: RoomType[] = ['Single', 'Double', 'Triple', 'Dormitory'];
}
