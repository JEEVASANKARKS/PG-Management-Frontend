import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { ApiError } from '@core/errors';
import {
  ToastService,
  UI_DRAWER_REF,
  UiButtonComponent,
  UiFormFieldComponent,
  UiIconButtonComponent,
  UiInputComponent,
} from '@shared/ui';
import { MessStore } from '../store/mess.store';

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-mess-day-drawer',
  imports: [
    ReactiveFormsModule,
    UiButtonComponent,
    UiFormFieldComponent,
    UiIconButtonComponent,
    UiInputComponent,
  ],
  templateUrl: './mess-day-drawer.component.html',
  styleUrl: './mess-drawer.css',
})
export class MessDayDrawerComponent {
  readonly store = inject(MessStore);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  private readonly toasts = inject(ToastService);

  readonly errors = signal<Record<string, string>>({});
  readonly form = new FormGroup({
    breakfast: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    lunch: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    snacks: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    dinner: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  readonly weekdayLabel: string;
  readonly propertyName: string;

  constructor() {
    const editing = this.store.editingDay();
    this.weekdayLabel = editing ? WEEKDAY_NAMES[editing.day.weekday] : 'Day';
    this.propertyName = editing?.propertyName ?? '';
    if (editing) {
      this.form.patchValue(editing.day.meals);
    }
  }

  close(): void {
    this.ref.dispose();
  }

  async save(): Promise<void> {
    const editing = this.store.editingDay();
    if (!editing) return;
    this.form.markAllAsTouched();
    const raw = this.form.getRawValue();
    const fieldErrors: Record<string, string> = {};
    if (!raw.breakfast.trim()) fieldErrors['breakfast'] = 'Breakfast menu is required.';
    if (!raw.lunch.trim()) fieldErrors['lunch'] = 'Lunch menu is required.';
    if (!raw.snacks.trim()) fieldErrors['snacks'] = 'Snacks menu is required.';
    if (!raw.dinner.trim()) fieldErrors['dinner'] = 'Dinner menu is required.';
    this.errors.set(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || !this.form.valid) return;

    try {
      await this.store.saveDay(editing.propertyId, editing.day.weekday, {
        breakfast: raw.breakfast.trim(),
        lunch: raw.lunch.trim(),
        snacks: raw.snacks.trim(),
        dinner: raw.dinner.trim(),
      });
      this.toasts.show(`${this.weekdayLabel} menu updated.`, 'success');
      this.close();
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        this.errors.set(error.fields);
      } else {
        this.toasts.show('Could not update menu.', 'error');
      }
    }
  }
}
