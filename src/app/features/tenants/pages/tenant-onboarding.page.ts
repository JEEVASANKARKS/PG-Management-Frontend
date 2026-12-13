import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { TplFormPageComponent } from '@shared/templates';
import { UiButtonComponent, UiDateInputComponent, UiFilePickerComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiStepperComponent, UiOption } from '@shared/ui';
import { validateOnboarding } from '../models/tenant.validators';
import { TenantsStore } from '../store/tenants.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tenant-onboarding-page',
  imports: [ReactiveFormsModule, TplFormPageComponent, UiButtonComponent, UiDateInputComponent, UiFilePickerComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiStepperComponent],
  templateUrl: './tenant-onboarding.page.html',
  styleUrl: './tenant-onboarding.page.css',
})
export class TenantOnboardingPageComponent {
  readonly store = inject(TenantsStore);
  readonly step = signal(0);
  readonly steps = [
    { label: 'Personal', active: true },
    { label: 'Emergency', active: false },
    { label: 'Stay', active: false },
    { label: 'KYC', active: false },
    { label: 'Review', active: false },
  ];
  readonly genderOptions: UiOption[] = [{ value: 'male', label: 'Male' }, { value: 'female', label: 'Female' }, { value: 'other', label: 'Other' }];
  readonly propertyOptions: UiOption[] = [{ value: 'prop_sunrise', label: 'Sunrise Residency' }, { value: 'prop_lotus', label: 'Lotus Court' }, { value: 'prop_urban', label: 'Urban Nest' }];
  readonly form = new FormGroup({
    fullName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    dob: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    gender: new FormControl('other', { nonNullable: true }),
    occupation: new FormControl('', { nonNullable: true }),
    emergencyName: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    emergencyPhone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    relation: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    propertyId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    bedId: new FormControl('', { nonNullable: true }),
  });
  readonly errors = signal<Record<string, string>>({});

  back(): void { if (this.step() > 0) this.step.update((value) => value - 1); }
  next(): void {
    if (this.step() < 4) this.step.update((value) => value + 1);
  }

  async create(): Promise<void> {
    const value = this.form.getRawValue();
    const errors = validateOnboarding(value);
    this.errors.set(errors);
    if (Object.keys(errors).length) return;
    await this.store.onboard(value);
  }
}
