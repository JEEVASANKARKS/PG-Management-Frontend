import { Component, inject } from '@angular/core';
import { AddPropertyModalComponent } from '../add-property-modal/add-property-modal.component';
import { AdminStateService } from '../../services/admin-state.service';
import { NewPropertyInput, Property } from '../../models/admin.models';

@Component({
  selector: 'app-property-management',
  standalone: true,
  imports: [AddPropertyModalComponent],
  templateUrl: './property-management.component.html'
})
export class PropertyManagementComponent {
  readonly state = inject(AdminStateService);
  selectedProperty: Property | null = null;
  isModalOpen = false;

  addProperty(input: NewPropertyInput): void {
    this.state.addProperty(input);
    this.isModalOpen = false;
  }

  toggleStatus(property: Property): void {
    this.state.togglePropertyStatus(property.id);
  }

  removeProperty(property: Property): void {
    if (window.confirm(`Delete ${property.name}? This demo action removes the branch from local state.`)) {
      this.state.removeProperty(property.id);
      this.selectedProperty = null;
    }
  }

  select(property: Property): void {
    this.selectedProperty = property;
  }

  sumFloors(total: number, property: Property): number {
    return total + property.floors;
  }

  managers(): string[] {
    return this.state.staff().filter((member) => member.role === 'Branch manager').map((member) => member.name);
  }

  statusClasses(status: Property['status']): string {
    return status === 'Active' ? 'bg-emerald-50 text-emerald-700' : status === 'Setup' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600';
  }
}
