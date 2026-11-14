import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AdminStateService } from '../../services/admin-state.service';
import { LedgerEntry } from '../../models/admin.models';

@Component({
  selector: 'app-financial-ledger',
  standalone: true,
  imports: [DatePipe],
  templateUrl: './financial-ledger.component.html'
})
export class FinancialLedgerComponent {
  readonly state = inject(AdminStateService);

  ledgerTypeClasses(type: LedgerEntry['type']): string {
    return type === 'Rent' ? 'bg-emerald-50 text-emerald-700' : type === 'Utility' ? 'bg-brand-50 text-brand-700' : 'bg-amber-50 text-amber-700';
  }

  statusClasses(status: LedgerEntry['status']): string {
    return status === 'Paid' ? 'text-emerald-600' : status === 'Pending' ? 'text-amber-600' : 'text-rose-600';
  }
}
