import { Component, inject } from '@angular/core';
import { AdminStateService } from '../../services/admin-state.service';
import { Bed, BedStatus } from '../../models/admin.models';

@Component({
  selector: 'app-bed-occupancy-grid',
  standalone: true,
  templateUrl: './bed-occupancy-grid.component.html'
})
export class BedOccupancyGridComponent {
  readonly state = inject(AdminStateService);
  readonly filters: Array<BedStatus | 'All'> = ['All', 'Available', 'Occupied', 'Maintenance', 'Reserved'];
  selectedFilter: BedStatus | 'All' = 'All';

  filteredBeds(): Bed[] {
    const beds = this.state.beds();
    return this.selectedFilter === 'All' ? beds : beds.filter((bed) => bed.status === this.selectedFilter);
  }

  selectFilter(filter: BedStatus | 'All'): void {
    this.selectedFilter = filter;
  }

  statusClasses(status: BedStatus): string {
    return status === 'Available' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : status === 'Occupied' ? 'border-brand-200 bg-brand-50 text-brand-700' : status === 'Reserved' ? 'border-violet-200 bg-violet-50 text-violet-700' : 'border-amber-200 bg-amber-50 text-amber-700';
  }

  statusDot(status: BedStatus): string {
    return status === 'Available' ? 'bg-emerald-500' : status === 'Occupied' ? 'bg-brand-500' : status === 'Reserved' ? 'bg-violet-500' : 'bg-amber-500';
  }

  filterCount(filter: BedStatus | 'All'): number {
    return filter === 'All' ? this.state.beds().length : this.state.beds().filter((bed) => bed.status === filter).length;
  }
}
