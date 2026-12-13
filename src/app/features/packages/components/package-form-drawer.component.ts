import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { INCLUSION_LABELS, INCLUSION_VALUES, Package } from '@core/models';
import { UI_DRAWER_REF, UiButtonComponent, UiCheckboxComponent, UiFormFieldComponent, UiMoneyInputComponent, UiSelectComponent, UiInputComponent, UiOption } from '@shared/ui';
import { PackagesStore } from '../store/packages.store';
import { PropertiesStore } from '@features/properties';
import { validatePackageForm, PackageFormValue } from '../models/package.validators';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-package-form-drawer',
  imports: [ReactiveFormsModule, UiButtonComponent, UiCheckboxComponent, UiFormFieldComponent, UiMoneyInputComponent, UiSelectComponent, UiInputComponent],
  templateUrl: './package-form-drawer.component.html',
  styleUrl: './package-form-drawer.component.css',
})
export class PackageFormDrawerComponent {
  readonly store = inject(PackagesStore);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  readonly propertiesStore = inject(PropertiesStore);
  readonly inclusionValues = INCLUSION_VALUES;
  readonly inclusionLabels = INCLUSION_LABELS;
  readonly statusOptions: UiOption[] = [{ value: 'active', label: 'Active' }, { value: 'archived', label: 'Archived' }];
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    monthlyRent: new FormControl<number>(0, { nonNullable: true, validators: [Validators.min(0)] }),
    deposit: new FormControl<number>(0, { nonNullable: true, validators: [Validators.min(0)] }),
    inclusions: new FormControl<(typeof INCLUSION_VALUES)[number][]>([], { nonNullable: true }),
    gstApplicable: new FormControl(false, { nonNullable: true }),
    status: new FormControl<Package['status']>('active', { nonNullable: true }),
  });
  readonly errors: Record<string, string> = {};
  readonly saving = { value: false };

  constructor() {
    const item = this.store.editing();
    if (item) this.form.patchValue({
      name: item.name,
      monthlyRent: item.monthlyRent,
      deposit: item.deposit,
      inclusions: item.inclusions,
      gstApplicable: item.gstApplicable,
      status: item.status,
    });
  }

  messEnabled(): boolean {
    return this.propertiesStore.detail()?.features.mess ?? false;
  }

  toggleInclusion(inclusion: (typeof INCLUSION_VALUES)[number], checked: boolean): void {
    const inclusions = new Set(this.form.controls.inclusions.value);
    if (checked) inclusions.add(inclusion); else inclusions.delete(inclusion);
    this.form.controls.inclusions.setValue([...inclusions]);
  }

  close(): void { this.store.editing.set(null); this.ref.dispose(); }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    const value = this.form.getRawValue() as PackageFormValue;
    Object.keys(this.errors).forEach((key) => delete this.errors[key]);
    Object.assign(this.errors, validatePackageForm(value));
    if (value.inclusions.includes('food') && !this.messEnabled()) {
      this.errors['inclusions'] = 'Food is available only when Mess is enabled.';
    }
    if (!this.form.valid || Object.keys(this.errors).length) return;
    this.saving.value = true;
    const saved = await this.store.save(value);
    this.saving.value = false;
    if (saved) this.close();
  }
}
