import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { ApiError } from '@core/errors';
import { GATE_PASS_TYPE_VALUES, GatePassType } from '@core/models';
import {
  ToastService,
  UI_DRAWER_REF,
  UiButtonComponent,
  UiDateInputComponent,
  UiFormFieldComponent,
  UiIconButtonComponent,
  UiOption,
  UiSelectComponent,
  UiTextareaComponent,
} from '@shared/ui';
import { GATE_PASS_TYPE_LABELS } from '../models/visitors.model';
import { VisitorsStore } from '../store/visitors.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-gate-pass-drawer',
  imports: [
    ReactiveFormsModule,
    UiButtonComponent,
    UiDateInputComponent,
    UiFormFieldComponent,
    UiIconButtonComponent,
    UiSelectComponent,
    UiTextareaComponent,
  ],
  templateUrl: './gate-pass-drawer.component.html',
  styleUrl: './visitors-drawer.css',
})
export class GatePassDrawerComponent {
  readonly store = inject(VisitorsStore);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  private readonly toasts = inject(ToastService);

  readonly errors = signal<Record<string, string>>({});
  readonly typeOptions: UiOption[] = GATE_PASS_TYPE_VALUES.map((value) => ({
    value,
    label: GATE_PASS_TYPE_LABELS[value],
  }));

  private readonly today = new Date().toISOString().slice(0, 10);

  readonly form = new FormGroup({
    type: new FormControl<GatePassType>('late_entry', { nonNullable: true, validators: [Validators.required] }),
    from: new FormControl(this.today, { nonNullable: true, validators: [Validators.required] }),
    to: new FormControl(this.today, { nonNullable: true, validators: [Validators.required] }),
    reason: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  close(): void {
    this.ref.dispose();
  }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    const raw = this.form.getRawValue();
    const fieldErrors: Record<string, string> = {};
    if (!raw.from) fieldErrors['from'] = 'Start date is required.';
    if (!raw.to) fieldErrors['to'] = 'Return date is required.';
    if (raw.from && raw.to && raw.to < raw.from) fieldErrors['to'] = 'Return date must be on or after start date.';
    if (!raw.reason.trim()) fieldErrors['reason'] = 'Reason is required.';
    this.errors.set(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || !this.form.valid) return;

    try {
      await this.store.createGatePass({
        type: raw.type,
        from: raw.from,
        to: raw.to,
        reason: raw.reason.trim(),
      });
      this.toasts.show('Gate pass requested.', 'success');
      this.close();
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        this.errors.set(error.fields);
      } else {
        this.toasts.show('Could not submit gate pass request.', 'error');
      }
    }
  }
}
