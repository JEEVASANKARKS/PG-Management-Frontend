import { Component, inject } from '@angular/core';
import { AdminStateService } from '../../services/admin-state.service';
import { Room } from '../../models/admin.models';

@Component({
  selector: 'app-room-grid',
  standalone: true,
  templateUrl: './room-grid.component.html'
})
export class RoomGridComponent {
  readonly state = inject(AdminStateService);

  occupancyPercent(room: Room): number {
    return room.totalBeds ? Math.round((room.occupiedBeds / room.totalBeds) * 100) : 0;
  }

  typeClasses(type: Room['type']): string {
    return type === 'Single' ? 'bg-violet-50 text-violet-700' : type === 'Double' ? 'bg-brand-50 text-brand-700' : 'bg-orange-50 text-orange-700';
  }

  roomStatus(room: Room): string {
    if (room.maintenanceBeds > 0) return 'Needs attention';
    if (room.occupiedBeds === room.totalBeds) return 'Full';
    if (room.occupiedBeds === 0) return 'Available';
    return 'Partially filled';
  }
}
