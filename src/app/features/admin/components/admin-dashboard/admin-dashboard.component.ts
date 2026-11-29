import { Component, computed } from '@angular/core';
import { inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminStateService } from '../../services/admin-state.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent {
  readonly state = inject(AdminStateService);
  readonly financialSeries = computed(() => {
    const grouped = new Map<string, { paid: number; pending: number }>();
    for (const bill of this.state.bills()) {
      const current = grouped.get(bill.month) ?? { paid: 0, pending: 0 };
      if (bill.status === 'Paid') current.paid += bill.totalAmount ?? bill.amount;
      else current.pending += bill.totalAmount ?? bill.amount;
      grouped.set(bill.month, current);
    }
    return Array.from(grouped.entries())
      .sort(([first], [second]) => Date.parse(`1 ${first}`) - Date.parse(`1 ${second}`))
      .slice(-6)
      .map(([month, values]) => ({ key: month, month: month.split(' ')[0], ...values, total: values.paid + values.pending }));
  });
  readonly maxMonthlyBilling = computed(() => Math.max(1, ...this.financialSeries().map((entry) => entry.total)));
  readonly collectedTotal = computed(() => this.state.bills().filter((bill) => bill.status === 'Paid')
    .reduce((total, bill) => total + (bill.totalAmount ?? bill.amount), 0));
  readonly pendingTotal = computed(() => this.state.bills().filter((bill) => bill.status !== 'Paid')
    .reduce((total, bill) => total + (bill.totalAmount ?? bill.amount), 0));

  unpaidBillCount(): number {
    return this.state.bills().filter((bill) => bill.status !== 'Paid').length;
  }

  pendingKycCount(): number {
    return this.state.tenants().filter((tenant) => tenant.kycStatus === 'Pending').length;
  }
}
