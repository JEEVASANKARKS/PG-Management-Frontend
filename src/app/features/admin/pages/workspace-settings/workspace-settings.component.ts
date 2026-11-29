import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PgFeature, PgMockStateService } from '../../../../core/pg-mock-state.service';
import { GatePass } from '../../../../core/models/pg.models';
import { AdminStateService } from '../../services/admin-state.service';

@Component({
  selector: 'app-workspace-settings',
  standalone: true,
  imports: [DatePipe, FormsModule],
  templateUrl: './workspace-settings.component.html'
})
export class WorkspaceSettingsComponent {
  readonly state = inject(PgMockStateService);
  readonly adminState = inject(AdminStateService);
  readonly escalatedPasses = computed(() => this.state.gatePasses().filter((pass) => pass.escalated && pass.status === 'Pending'));
  readonly options: { key: PgFeature; title: string; description: string }[] = [
    { key: 'enableManagers', title: 'Manager access', description: 'Allow assigned managers to access their operations portal.' },
    { key: 'enableMess', title: 'Mess & menu', description: 'Show menu management and resident meal preferences.' },
    { key: 'enableGatePass', title: 'Visitors & gate pass', description: 'Enable tenant requests and manager approvals.' },
    { key: 'enableAssets', title: 'Inventory & assets', description: 'Track appliances, equipment and servicing.' },
    { key: 'ebIncluded', title: 'Electricity included', description: 'Use the property default rent + electricity package.' },
    { key: 'enableGst', title: 'GST billing', description: 'Show GST line items and calculate configured GST on invoices.' },
    { key: 'gstIncluded', title: 'GST included in listed total', description: 'Treat GST as included in the displayed amount rather than adding it on top.' },
    { key: 'enableRatings', title: 'Food ratings', description: 'Show meal ratings only when feedback has been provided.' }
  ];
  selectedPass: GatePass | null = null;
  passVerified = false;

  setFeature(feature: PgFeature, event: Event): void {
    this.state.setFeature(feature, (event.target as HTMLInputElement).checked);
  }

  reviewPass(pass: GatePass): void {
    this.selectedPass = pass;
    this.passVerified = false;
  }

  closePass(): void {
    this.selectedPass = null;
  }

  approvePass(): void {
    if (!this.selectedPass || !this.passVerified) return;
    this.state.updateGatePass(this.selectedPass.id, 'Approved', true);
    this.closePass();
  }

  reviewSpaceProposal(proposalId: string, approved: boolean): void {
    this.adminState.reviewSpaceProposal(proposalId, approved);
  }
}
