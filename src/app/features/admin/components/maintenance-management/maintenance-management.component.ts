import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { MaintenanceCategory, MaintenanceTicket, Priority, TicketStatus } from '../../models/admin.models';

@Component({
  selector: 'app-maintenance-management',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './maintenance-management.component.html'
})
export class MaintenanceManagementComponent {
  readonly state = inject(AdminStateService);
  private readonly fb = inject(FormBuilder);
  readonly categories: MaintenanceCategory[] = ['Plumbing', 'Electrical', 'Wi-Fi', 'Food/Mess', 'Carpentry'];
  readonly ticketForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(4)]],
    category: ['Plumbing' as MaintenanceCategory, Validators.required],
    priority: ['Medium' as Priority, Validators.required],
    propertyName: ['', Validators.required],
    roomNumber: ['', Validators.required],
    raisedBy: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(8)]]
  });
  isCreateOpen = false;
  readonly priorityFilters: Array<Priority | 'All'> = ['All', 'High', 'Medium', 'Low'];
  selectedPriority: Priority | 'All' = 'All';

  openCreate(): void {
    this.isCreateOpen = true;
    this.ticketForm.reset({
      title: '',
      category: 'Plumbing',
      priority: 'Medium',
      propertyName: this.state.properties()[0]?.name ?? '',
      roomNumber: '',
      raisedBy: '',
      description: ''
    });
  }

  submitTicket(): void {
    if (this.ticketForm.invalid) {
      this.ticketForm.markAllAsTouched();
      return;
    }
    const value = this.ticketForm.getRawValue();
    this.state.addMaintenanceTicket({
      id: `ticket-${Date.now()}`,
      title: value.title,
      category: value.category,
      propertyName: value.propertyName,
      roomNumber: value.roomNumber,
      raisedBy: value.raisedBy,
      assignedTo: 'Unassigned',
      priority: value.priority,
      status: 'Open',
      createdAt: 'Just now',
      description: value.description
    });
    this.isCreateOpen = false;
  }

  closeCreate(): void {
    this.isCreateOpen = false;
  }

  filteredTickets(): MaintenanceTicket[] {
    return this.selectedPriority === 'All' ? this.state.tickets() : this.state.tickets().filter((ticket) => ticket.priority === this.selectedPriority);
  }

  priorityClasses(priority: Priority): string {
    return priority === 'High' ? 'bg-rose-50 text-rose-700' : priority === 'Medium' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600';
  }

  statusClasses(status: TicketStatus): string {
    return status === 'Open' ? 'bg-rose-50 text-rose-700' : status === 'In Progress' ? 'bg-amber-50 text-amber-700' : status === 'Resolved' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600';
  }

  nextStatus(ticket: MaintenanceTicket): TicketStatus {
    return ticket.status === 'Open' ? 'In Progress' : ticket.status === 'In Progress' ? 'Resolved' : ticket.status === 'Resolved' ? 'Closed' : 'Open';
  }

  countByStatus(status: TicketStatus): number {
    return this.state.tickets().filter((ticket) => ticket.status === status).length;
  }

  countByPriority(priority: Priority): number {
    return this.state.tickets().filter((ticket) => ticket.priority === priority).length;
  }
}
