import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { Bed, BedStatus, Property, Room } from '../../models/admin.models';

@Component({
  selector: 'app-space-management',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './space-management.component.html'
})
export class SpaceManagementComponent {
  readonly state = inject(AdminStateService);
  selectedPropertyId = 'property-1';
  selectedFloor = 'All';

  get selectedProperty(): Property | undefined {
    return this.state.properties().find((property) => property.id === this.selectedPropertyId);
  }

  get floors(): string[] {
    const floors = this.state.rooms().filter((room) => room.propertyId === this.selectedPropertyId).map((room) => `${room.floor}`);
    return ['All', ...Array.from(new Set(floors))];
  }

  roomsForProperty(): Room[] {
    return this.state.rooms().filter((room) => room.propertyId === this.selectedPropertyId && (this.selectedFloor === 'All' || `${room.floor}` === this.selectedFloor));
  }

  bedsForRoom(room: Room): Bed[] {
    return this.state.beds().filter((bed) => bed.propertyId === room.propertyId && bed.roomNumber === room.number);
  }

  statusClasses(status: BedStatus): string {
    return status === 'Available' ? 'bg-emerald-50 text-emerald-700' : status === 'Occupied' ? 'bg-brand-50 text-brand-700' : status === 'Reserved' ? 'bg-violet-50 text-violet-700' : 'bg-amber-50 text-amber-700';
  }

  typeClasses(type: Room['type']): string {
    return type === 'Single' ? 'bg-violet-50 text-violet-700' : type === 'Double' ? 'bg-brand-50 text-brand-700' : type === 'Triple' ? 'bg-orange-50 text-orange-700' : 'bg-slate-100 text-slate-700';
  }

  moveBed(bed: Bed, roomNumber: string): void {
    if (roomNumber && roomNumber !== bed.roomNumber) this.state.reassignBed(bed.id, roomNumber);
  }
}
