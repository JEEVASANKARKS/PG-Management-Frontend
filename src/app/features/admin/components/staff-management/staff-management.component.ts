import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { StaffMember, StaffRole } from '../../models/admin.models';

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './staff-management.component.html'
})
export class StaffManagementComponent {
  readonly state = inject(AdminStateService);
  readonly roles: StaffRole[] = ['Admin', 'Branch manager', 'Warden', 'Maintenance', 'Cleaning', 'Security'];
  newStaff = { name: '', email: '', role: 'Warden' as StaffRole, propertyName: 'Nestoria Koramangala' };
  readonly permissionRows = [
    { label: 'All properties', admin: true, manager: false, warden: false, maintenance: false, cleaning: false, security: false },
    { label: 'Assigned property data', admin: true, manager: true, warden: true, maintenance: true, cleaning: true, security: true },
    { label: 'Tenant KYC & agreements', admin: true, manager: true, warden: true, maintenance: false, cleaning: false, security: false },
    { label: 'Financial ledger', admin: true, manager: true, warden: false, maintenance: false, cleaning: false, security: false },
    { label: 'Maintenance tickets', admin: true, manager: true, warden: true, maintenance: true, cleaning: false, security: false },
    { label: 'Staff & permissions', admin: true, manager: false, warden: false, maintenance: false, cleaning: false, security: false }
  ];

  inviteStaff(): void {
    if (!this.newStaff.name || !this.newStaff.email) return;
    if (this.newStaff.role === 'Branch manager' && !this.state.features().enableManagers) return;
    const assignedProperties = this.newStaff.role === 'Admin'
      ? ['All properties']
      : this.newStaff.propertyName ? [this.newStaff.propertyName] : ['Unassigned'];
    const staff: StaffMember = { id: `staff-${Date.now()}`, name: this.newStaff.name, email: this.newStaff.email, role: this.newStaff.role, assignedProperties, status: 'Invited', lastActive: 'Pending invite' };
    this.state.addStaff(staff);
    this.newStaff = { name: '', email: '', role: 'Warden', propertyName: this.state.properties()[0]?.name ?? '' };
  }

  roleKey(role: StaffRole): 'admin' | 'manager' | 'warden' | 'maintenance' | 'cleaning' | 'security' {
    return role === 'Admin' ? 'admin' : role === 'Branch manager' ? 'manager' : role === 'Warden' ? 'warden' : role === 'Maintenance' ? 'maintenance' : role === 'Cleaning' ? 'cleaning' : 'security';
  }

  countRole(role: StaffRole): number {
    return this.state.staff().filter((member) => member.role === role).length;
  }

  countStatus(status: StaffMember['status']): number {
    return this.state.staff().filter((member) => member.status === status).length;
  }
}
