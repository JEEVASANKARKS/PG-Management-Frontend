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
  readonly roles: StaffRole[] = ['Admin', 'Branch manager', 'Warden', 'Maintenance'];
  newStaff = { name: '', email: '', role: 'Warden' as StaffRole };
  readonly permissionRows = [
    { label: 'All properties', admin: true, manager: false, warden: false, maintenance: false },
    { label: 'Assigned property data', admin: true, manager: true, warden: true, maintenance: true },
    { label: 'Tenant KYC & agreements', admin: true, manager: true, warden: true, maintenance: false },
    { label: 'Financial ledger', admin: true, manager: true, warden: false, maintenance: false },
    { label: 'Maintenance tickets', admin: true, manager: true, warden: true, maintenance: true },
    { label: 'Staff & permissions', admin: true, manager: false, warden: false, maintenance: false }
  ];

  inviteStaff(): void {
    if (!this.newStaff.name || !this.newStaff.email) return;
    const staff: StaffMember = { id: `staff-${Date.now()}`, name: this.newStaff.name, email: this.newStaff.email, role: this.newStaff.role, assignedProperties: this.newStaff.role === 'Admin' ? ['All properties'] : ['Unassigned'], status: 'Invited', lastActive: 'Pending invite' };
    this.state.addStaff(staff);
    this.newStaff = { name: '', email: '', role: 'Warden' };
  }

  roleKey(role: StaffRole): 'admin' | 'manager' | 'warden' | 'maintenance' {
    return role === 'Admin' ? 'admin' : role === 'Branch manager' ? 'manager' : role === 'Warden' ? 'warden' : 'maintenance';
  }

  countRole(role: StaffRole): number {
    return this.state.staff().filter((member) => member.role === role).length;
  }

  countStatus(status: StaffMember['status']): number {
    return this.state.staff().filter((member) => member.status === status).length;
  }
}
