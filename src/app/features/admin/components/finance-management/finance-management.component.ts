import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { Expense } from '../../models/admin.models';

@Component({
  selector: 'app-finance-management',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './finance-management.component.html'
})
export class FinanceManagementComponent {
  readonly state = inject(AdminStateService);
  private readonly fb = inject(FormBuilder);
  readonly expenseForm = this.fb.nonNullable.group({
    category: ['Electricity' as Expense['category'], Validators.required],
    description: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
    propertyName: ['Nestoria Koramangala', Validators.required]
  });
  billsGenerated = false;

  generateBills(): void {
    this.billsGenerated = true;
  }

  recordExpense(): void {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      return;
    }
    const value = this.expenseForm.getRawValue();
    this.state.addExpense({ id: `expense-${Date.now()}`, propertyName: value.propertyName, category: value.category, description: value.description, amount: value.amount, date: new Date().toISOString().slice(0, 10), status: 'Recorded' });
    this.expenseForm.reset({ category: 'Electricity', description: '', amount: 0, propertyName: 'Nestoria Koramangala' });
  }

  downloadStatement(): void {
    window.print();
  }

  pendingBillCount(): number {
    return this.state.bills().filter((bill) => bill.status !== 'Paid').length;
  }

  billStatusClasses(status: string): string {
    return status === 'Paid' ? 'text-emerald-600 bg-emerald-50' : status === 'Pending' ? 'text-amber-600 bg-amber-50' : 'text-rose-600 bg-rose-50';
  }
}
