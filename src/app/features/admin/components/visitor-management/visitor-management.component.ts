import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { GatePass, Visitor, VisitorStatus } from '../../models/admin.models';

@Component({
  selector: 'app-visitor-management',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './visitor-management.component.html'
})
export class VisitorManagementComponent {
  readonly state = inject(AdminStateService);
  isVisitorModalOpen = false;
  visitorVerified = false;
  gatePassVerified = false;
  selectedGatePass: GatePass | null = null;
  gatePassAction: GatePass['status'] = 'Approved';
  visitorForm = { visitorName: '', tenantName: '', propertyName: '', phone: '', purpose: '', entryTime: '10:00', expectedAt: '' };

  openVisitorModal(): void {
    this.visitorVerified = false;
    const now = new Date();
    const localDateTime = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    this.visitorForm = {
      visitorName: '',
      tenantName: this.state.tenants()[0]?.name ?? '',
      propertyName: this.state.properties()[0]?.name ?? '',
      phone: '',
      purpose: '',
      entryTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      expectedAt: localDateTime
    };
    this.isVisitorModalOpen = true;
  }

  submitVisitor(): void {
    const form = this.visitorForm;
    if (!this.visitorVerified || !form.visitorName.trim() || !form.tenantName.trim() || !form.propertyName.trim() || !form.phone.trim() || !form.purpose.trim() || !form.entryTime || !form.expectedAt) return;
    this.state.addVisitor({
      id: `visitor-${Date.now()}`,
      visitorName: form.visitorName.trim(),
      tenantName: form.tenantName.trim(),
      propertyName: form.propertyName,
      phone: form.phone.trim(),
      purpose: form.purpose.trim(),
      entryTime: form.entryTime,
      expectedAt: form.expectedAt,
      status: 'Checked in',
      verified: true
    });
    this.isVisitorModalOpen = false;
  }

  openGatePass(pass: GatePass, action: GatePass['status']): void {
    this.selectedGatePass = pass;
    this.gatePassAction = action;
    this.gatePassVerified = false;
  }

  closeGatePass(): void {
    this.selectedGatePass = null;
  }

  submitGatePass(): void {
    if (!this.selectedGatePass || !this.gatePassVerified) return;
    this.state.updateGatePassStatus(this.selectedGatePass.id, this.gatePassAction, true);
    this.closeGatePass();
  }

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
