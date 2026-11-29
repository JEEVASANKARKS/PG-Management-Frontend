import { Component, inject } from '@angular/core';
import { AddPropertyModalComponent } from '../add-property-modal/add-property-modal.component';
import { AdminStateService } from '../../services/admin-state.service';
import { NewPropertyInput, Property, PropertyApiStatus, PropertyUtility } from '../../models/admin.models';

@Component({
  selector: 'app-property-management',
  standalone: true,
  imports: [AddPropertyModalComponent],
  templateUrl: './property-management.component.html'
})
export class PropertyManagementComponent {
  readonly state = inject(AdminStateService);
  selectedPropertyId: string | null = null;
  editingProperty: Property | null = null;
  isModalOpen = false;
  isDetailsOpen = false;
  mobileMetric: 'branches' | 'floors' | 'rooms' | 'capacity' | null = null;

  get selectedProperty(): Property | null {
    return this.state.properties().find((property) => property.id === this.selectedPropertyId) ?? null;
  }

  get availableUtilities(): PropertyUtility[] {
    const utilities = new Map<number, PropertyUtility>();
    this.state.properties().forEach((property) => property.utilities?.forEach((utility) => utilities.set(utility.utilityId, utility)));
    return Array.from(utilities.values());
  }

  get foodPackageName(): (id: string | null | undefined) => string {
    return (id) => this.state.foodPackages().find((foodPackage) => foodPackage.id === id)?.name ?? 'No food package';
  }

  openCreateModal(): void {
    this.editingProperty = null;
    this.isModalOpen = true;
  }

  openEditModal(property: Property): void {
    this.isDetailsOpen = false;
    this.editingProperty = property;
    this.isModalOpen = true;
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.editingProperty = null;
  }

  saveProperty(input: NewPropertyInput): void {
    if (this.editingProperty) this.state.updateProperty(this.editingProperty.id, input);
    else this.state.addProperty(input);
    this.closeModal();
  }

  toggleStatus(property: Property): void {
    this.state.togglePropertyStatus(property.id);
  }

  removeProperty(property: Property): void {
    if (window.confirm(`Delete ${property.name}? This cannot be undone if no records reference it.`)) {
      this.state.removeProperty(property.id);
      if (this.selectedPropertyId === property.id) this.closeDetails();
    }
  }

  select(property: Property): void {
    this.selectedPropertyId = property.id;
    this.isDetailsOpen = true;
    this.state.loadProperty(property.id);
  }

  closeDetails(): void {
    this.isDetailsOpen = false;
    this.selectedPropertyId = null;
  }

  toggleMobileMetric(metric: NonNullable<PropertyManagementComponent['mobileMetric']>): void {
    this.mobileMetric = this.mobileMetric === metric ? null : metric;
  }

  assignManager(property: Property, managerId: string): void {
    this.state.assignPropertyManager(property.id, managerId ? Number(managerId) : null);
  }

  statusClasses(status: Property['status']): string {
    if (status === 'Active') return 'bg-emerald-50 text-emerald-700';
    if (status === 'In progress' || status === 'Setup') return 'bg-amber-50 text-amber-700';
    if (status === 'Inactive') return 'bg-rose-50 text-rose-700';
    return 'bg-slate-100 text-slate-600';
  }

  apiStatus(status: Property['status']): PropertyApiStatus {
    return status === 'Active' ? 'ACTIVE' : status === 'Inactive' ? 'INACTIVE' : status === 'In progress' ? 'IN_PROGRESS' : 'PAUSED';
  }
}
