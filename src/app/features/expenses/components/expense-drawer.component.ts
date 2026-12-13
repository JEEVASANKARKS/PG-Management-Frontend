import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { PropertyContextService } from '@core/context';
import { ApiError } from '@core/errors';
import { FeatureAccessService } from '@core/features';
import {
  ToastService,
  UI_DRAWER_REF,
  UiButtonComponent,
  UiDateInputComponent,
  UiFormFieldComponent,
  UiIconButtonComponent,
  UiInputComponent,
  UiMoneyInputComponent,
  UiOption,
  UiSelectComponent,
  UiTextareaComponent,
} from '@shared/ui';
import { EXPENSE_CATEGORIES } from '../models/expenses.model';
import { ExpensesStore } from '../store/expenses.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-expense-drawer',
  imports: [
    ReactiveFormsModule,
    UiButtonComponent,
    UiDateInputComponent,
    UiFormFieldComponent,
    UiIconButtonComponent,
    UiInputComponent,
    UiMoneyInputComponent,
    UiSelectComponent,
    UiTextareaComponent,
  ],
  templateUrl: './expense-drawer.component.html',
  styleUrl: './expense-drawer.component.css',
})
export class ExpenseDrawerComponent {
  readonly store = inject(ExpensesStore);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  private readonly context = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly toasts = inject(ToastService);

  readonly errors = signal<Record<string, string>>({});
  readonly categoryOptions: UiOption[] = EXPENSE_CATEGORIES.map((value) => ({ value, label: value }));
  readonly propertyOptions = computed<UiOption[]>(() =>
    this.context
      .accessibleProperties()
      .filter((property) => this.features.isEnabled('expenses', property.id))
      .map((property) => ({ value: property.id, label: property.name })),
  );

  private readonly today = new Date().toISOString().slice(0, 10);

  readonly form = new FormGroup({
    propertyId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    category: new FormControl<string>('Utilities', { nonNullable: true, validators: [Validators.required] }),
    amount: new FormControl<number | null>(null, { validators: [Validators.required, Validators.min(1)] }),
    date: new FormControl(this.today, { nonNullable: true, validators: [Validators.required] }),
    vendor: new FormControl('', { nonNullable: true }),
    note: new FormControl('', { nonNullable: true }),
  });

  constructor() {
    const active = this.context.activeContext();
    const firstEnabled = this.propertyOptions()[0]?.value ?? '';
    const initial = active !== 'all' && this.features.isEnabled('expenses', active) ? active : firstEnabled;
    this.form.patchValue({ propertyId: initial });
  }

  close(): void {
    this.ref.dispose();
  }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    const raw = this.form.getRawValue();
    const fieldErrors: Record<string, string> = {};
    if (!raw.propertyId) fieldErrors['propertyId'] = 'Select a property.';
    if (!raw.category) fieldErrors['category'] = 'Select a category.';
    if (!raw.amount || raw.amount <= 0) fieldErrors['amount'] = 'Enter an amount greater than 0.';
    if (!raw.date) fieldErrors['date'] = 'Date is required.';
    this.errors.set(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || !this.form.valid) return;

    try {
      await this.store.create({
        propertyId: raw.propertyId,
        category: raw.category,
        amount: raw.amount!,
        date: raw.date,
        ...(raw.vendor.trim() ? { vendor: raw.vendor.trim() } : {}),
        ...(raw.note.trim() ? { note: raw.note.trim() } : {}),
      });
      this.toasts.show('Expense logged.', 'success');
      this.close();
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        this.errors.set(error.fields);
      } else {
        this.toasts.show('Could not log expense.', 'error');
      }
    }
  }
}
