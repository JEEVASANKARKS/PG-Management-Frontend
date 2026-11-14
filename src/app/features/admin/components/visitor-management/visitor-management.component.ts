import { Component, inject } from '@angular/core';
import { AdminStateService } from '../../services/admin-state.service';
import { Visitor, VisitorStatus } from '../../models/admin.models';

@Component({
  selector: 'app-visitor-management',
  standalone: true,
  templateUrl: './visitor-management.component.html'
})
export class VisitorManagementComponent {
  readonly state = inject(AdminStateService);

  statusClasses(status: VisitorStatus): string {
    return status === 'Checked in' ? 'bg-emerald-50 text-emerald-700' : status === 'Expected' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600';
  }

  checkOut(visitor: Visitor): void {
    this.state.checkOutVisitor(visitor.id);
  }

  visitorCount(status: VisitorStatus): number {
    return this.state.visitors().filter((visitor) => visitor.status === status).length;
  }

  pendingPasses(): number {
    return this.state.gatePasses().filter((pass) => pass.status === 'Pending').length;
  }
}
