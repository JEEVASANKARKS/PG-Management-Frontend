import { Component, inject } from '@angular/core';
import { AddPropertyModalComponent } from '../add-property-modal/add-property-modal.component';
import { AdminStateService } from '../../services/admin-state.service';
import { NewPropertyInput, Property } from '../../models/admin.models';

@Component({
  selector: 'app-property-table',
  standalone: true,
  imports: [AddPropertyModalComponent],
  templateUrl: './property-table.component.html'
})
export class PropertyTableComponent {
  readonly state = inject(AdminStateService);
  isModalOpen = false;

  openModal(): void {
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
  }

  addProperty(input: NewPropertyInput): void {
    this.state.addProperty(input);
    this.closeModal();
  }

  occupancyTone(property: Property): string {
    if (property.occupancy >= 85) return 'bg-emerald-500';
    if (property.occupancy >= 70) return 'bg-amber-400';
    return 'bg-rose-400';
  }

  statusClasses(status: Property['status']): string {
    return status === 'Active' ? 'bg-emerald-50 text-emerald-700' : status === 'Setup' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600';
  }
}
