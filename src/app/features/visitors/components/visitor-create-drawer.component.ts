import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { PropertyContextService } from '@core/context';
import { ApiError } from '@core/errors';
import { FeatureAccessService } from '@core/features';
import {
  ToastService,
  UI_DRAWER_REF,
  UiButtonComponent,
  UiFormFieldComponent,
  UiIconButtonComponent,
  UiInputComponent,
  UiOption,
  UiSelectComponent,
} from '@shared/ui';
import { VisitorsStore } from '../store/visitors.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-visitor-create-drawer',
  imports: [
    ReactiveFormsModule,
    UiButtonComponent,
    UiFormFieldComponent,
    UiIconButtonComponent,
    UiInputComponent,
    UiSelectComponent,
  ],
  templateUrl: './visitor-create-drawer.component.html',
  styleUrl: './visitors-drawer.css',
})
export class VisitorCreateDrawerComponent {
  readonly store = inject(VisitorsStore);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  private readonly context = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly toasts = inject(ToastService);

  readonly errors = signal<Record<string, string>>({});
  readonly selectedPropertyId = signal('');

  readonly propertyOptions = computed<UiOption[]>(() =>
    this.context
      .accessibleProperties()
      .filter((property) => this.features.isEnabled('visitors', property.id))
      .map((property) => ({ value: property.id, label: property.name })),
  );

  readonly tenantOptions = computed<UiOption[]>(() => {
    const propertyId = this.selectedPropertyId();
    return this.store
      .tenantOptions()
      .filter((tenant) => !propertyId || tenant.propertyId === propertyId)
      .map((tenant) => ({ value: tenant.id, label: tenant.fullName }));
  });

  readonly form = new FormGroup({
    propertyId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    tenantId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    phone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    purpose: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    void this.store.loadTenantOptions();
    const active = this.context.activeContext();
    const firstEnabled = this.propertyOptions()[0]?.value ?? '';
    const initialProperty = active !== 'all' && this.features.isEnabled('visitors', active) ? active : firstEnabled;
    this.selectedPropertyId.set(initialProperty);
    this.form.patchValue({ propertyId: initialProperty });
    this.form.controls.propertyId.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.selectedPropertyId.set(value);
      this.form.controls.tenantId.setValue('');
    });
  }

  close(): void {
    this.ref.dispose();
  }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    const raw = this.form.getRawValue();
    const fieldErrors: Record<string, string> = {};
    if (!raw.propertyId) fieldErrors['propertyId'] = 'Select a property.';
    if (!raw.tenantId) fieldErrors['tenantId'] = 'Select a resident.';
    if (!raw.name.trim()) fieldErrors['name'] = 'Visitor name is required.';
    if (raw.phone.trim().length < 8) fieldErrors['phone'] = 'Enter a valid phone number.';
    if (!raw.purpose.trim()) fieldErrors['purpose'] = 'Purpose of visit is required.';
    this.errors.set(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || !this.form.valid) return;

    try {
      await this.store.createVisitor({
        propertyId: raw.propertyId,
        tenantId: raw.tenantId,
        name: raw.name.trim(),
        phone: raw.phone.trim(),
        purpose: raw.purpose.trim(),
      });
      this.toasts.show('Visitor logged.', 'success');
      this.close();
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        this.errors.set(error.fields);
      } else {
        this.toasts.show('Could not log visitor.', 'error');
      }
    }
  }
}
