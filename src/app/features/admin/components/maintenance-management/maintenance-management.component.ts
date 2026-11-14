import { Component, inject } from '@angular/core';
import { AdminStateService } from '../../services/admin-state.service';
import { MaintenanceTicket, Priority, TicketStatus } from '../../models/admin.models';

@Component({
  selector: 'app-maintenance-management',
  standalone: true,
  templateUrl: './maintenance-management.component.html'
})
export class MaintenanceManagementComponent {
  readonly state = inject(AdminStateService);
  readonly priorityFilters: Array<Priority | 'All'> = ['All', 'High', 'Medium', 'Low'];
  selectedPriority: Priority | 'All' = 'All';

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
