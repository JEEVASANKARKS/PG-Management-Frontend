import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { UI_DRAWER_REF, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiSwitchComponent, UiOption } from '@shared/ui';
import { PropertiesStore } from '../store/properties.store';
import { validatePropertyForm } from '../models/property.validators';
import { PropertyFormValue } from '../models/property-list-item';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-property-form-drawer',
  imports: [ReactiveFormsModule, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiSwitchComponent],
  templateUrl: './property-form-drawer.component.html',
  styleUrl: './property-form-drawer.component.css',
})
export class PropertyFormDrawerComponent {
  readonly store = inject(PropertiesStore);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    code: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    type: new FormControl<'men' | 'women' | 'co_ed'>('co_ed', { nonNullable: true }),
    status: new FormControl<'draft' | 'active' | 'inactive'>('active', { nonNullable: true }),
    line1: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    state: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    pincode: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{6}$/)] }),
    gstEnabled: new FormControl(false, { nonNullable: true }),
    gstRatePercent: new FormControl(0, { nonNullable: true }),
    gstMode: new FormControl<'included' | 'additional'>('additional', { nonNullable: true }),
  });
  readonly typeOptions: UiOption[] = [{ value: 'men', label: 'Men' }, { value: 'women', label: 'Women' }, { value: 'co_ed', label: 'Co-ed' }];
  readonly statusOptions: UiOption[] = [{ value: 'draft', label: 'Draft' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }];
  readonly gstOptions: UiOption[] = [{ value: 'included', label: 'Included' }, { value: 'additional', label: 'Additional' }];
  readonly errors: Record<string, string> = {};
  readonly saving = { value: false };

  constructor() {
    const property = this.store.editing();
    if (property) this.form.patchValue({
      name: property.name,
      code: property.code,
      type: property.type,
      status: property.status,
      line1: property.address.line1,
      city: property.address.city,
      state: property.address.state,
      pincode: property.address.pincode,
      gstEnabled: property.billing.gstEnabled,
      gstRatePercent: property.billing.gstRatePercent,
      gstMode: property.billing.gstMode,
    });
  }

  close(): void { this.store.editing.set(null); this.ref.dispose(); }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    const value = this.form.getRawValue() as PropertyFormValue;
    Object.keys(this.errors).forEach((key) => delete this.errors[key]);
    Object.assign(this.errors, validatePropertyForm(value));
    if (!this.form.valid || Object.keys(this.errors).length) return;
    this.saving.value = true;
    const saved = await this.store.save(value);
    this.saving.value = false;
    if (saved) this.close();
  }
}
