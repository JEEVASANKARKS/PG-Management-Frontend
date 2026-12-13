import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { AuthService } from '@core/auth';
import { formatInr } from '@core/utils';
import { UI_DRAWER_REF, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiOption, ToastService } from '@shared/ui';
import { BillingStore } from '../store/billing.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-bill-detail-drawer',
  imports: [ReactiveFormsModule, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent],
  templateUrl: './bill-detail-drawer.component.html',
  styleUrl: './bill-detail-drawer.component.css',
})
export class BillDetailDrawerComponent {
  readonly store = inject(BillingStore);
  readonly auth = inject(AuthService);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  private readonly toasts = inject(ToastService);
  readonly isAdmin = this.auth.user()?.role === 'admin';
  readonly paymentForm = new FormGroup({
    amount: new FormControl<number>(0, { nonNullable: true, validators: [Validators.min(1)] }),
    method: new FormControl<'cash' | 'upi' | 'bank_transfer' | 'card'>('bank_transfer', { nonNullable: true }),
    reference: new FormControl('', { nonNullable: true }),
  });
  readonly adjustmentForm = new FormGroup({
    amount: new FormControl<number>(0, { nonNullable: true }),
    label: new FormControl('Adjustment', { nonNullable: true }),
  });
  readonly methodOptions: UiOption[] = [
    { value: 'cash', label: 'Cash' }, { value: 'upi', label: 'UPI' },
    { value: 'bank_transfer', label: 'Bank transfer' }, { value: 'card', label: 'Card' },
  ];
  readonly pending = signal(false);

  close(): void { this.ref.dispose(); }
  money(amount: number): string { return formatInr(amount); }

  async recordPayment(): Promise<void> {
    const detail = this.store.detail();
    if (!detail || this.paymentForm.invalid) return;
    const value = this.paymentForm.getRawValue();
    this.pending.set(true);
    try {
      await this.store.recordPayment(detail.bill.id, Number(value.amount), value.method, value.reference);
      await this.store.loadDetail(detail.bill.id);
      this.toasts.show('Payment recorded.', 'success');
    } finally { this.pending.set(false); }
  }

  async voidBill(): Promise<void> {
    const detail = this.store.detail();
    if (!detail) return;
    await this.store.voidBill(detail.bill.id);
    await this.store.loadDetail(detail.bill.id);
  }

  async adjust(): Promise<void> {
    const detail = this.store.detail();
    if (!detail) return;
    const value = this.adjustmentForm.getRawValue();
    await this.store.adjust(detail.bill.id, value.amount, value.label);
    await this.store.loadDetail(detail.bill.id);
  }
}
