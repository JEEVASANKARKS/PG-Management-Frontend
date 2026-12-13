import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';

import { FEATURE_LABELS, FEATURE_KEYS, FeatureKey } from '@core/models';
import { ThemeService } from '@core/theme';
import { TplSettingsPageComponent } from '@shared/templates';
import { UiButtonComponent, UiConfirmDialogComponent, UiDialogService, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiSwitchComponent, UiOption, ToastService } from '@shared/ui';
import { SettingsStore } from '../store/settings.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-settings-page',
  imports: [FormsModule, ReactiveFormsModule, TplSettingsPageComponent, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiSwitchComponent],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.css',
})
export class SettingsPageComponent {
  readonly store = inject(SettingsStore);
  readonly theme = inject(ThemeService);
  private readonly dialogs = inject(UiDialogService);
  private readonly toasts = inject(ToastService);
  readonly activeSection = signal('workspace');
  readonly featureKeys: FeatureKey[] = [...FEATURE_KEYS];
  readonly featureLabels = FEATURE_LABELS;
  readonly currencyOptions: UiOption[] = [{ value: 'INR', label: 'INR — Indian rupee' }, { value: 'USD', label: 'USD — US dollar' }];
  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    currency: new FormControl('INR', { nonNullable: true }),
    dueDay: new FormControl(7, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.max(28)] }),
  });

  constructor() {
    void this.store.load().then(() => {
      const workspace = this.store.workspace();
      if (workspace) this.form.patchValue({ name: workspace.name, currency: workspace.currency, dueDay: workspace.billing.dueDay });
    });
  }

  async save(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const existing = this.store.workspace();
    if (!existing) return;
    const saved = await this.store.save({
      ...existing,
      name: this.form.controls.name.value,
      currency: this.form.controls.currency.value,
      billing: { dueDay: this.form.controls.dueDay.value },
    });
    if (saved) this.toasts.show('Workspace settings saved.', 'success');
  }

  async toggleFeature(feature: FeatureKey, enabled: boolean): Promise<void> {
    const existing = this.store.workspace();
    if (!existing) return;
    await this.store.save({ ...existing, featureCatalog: { ...existing.featureCatalog, [feature]: enabled } });
  }

  featureEnabled(feature: FeatureKey): boolean {
    return this.store.workspace()?.featureCatalog[feature] ?? false;
  }

  setSection(section: string): void { this.activeSection.set(section); }

  confirmReset(): void {
    const ref = this.dialogs.open(UiConfirmDialogComponent, {
      data: { title: 'Reset demo data?', message: 'This restores all demo records and workspace settings.', confirmLabel: 'Reset data', typedConfirmation: 'RESET' },
      role: 'alertdialog',
    });
    ref.closed.subscribe((confirmed) => {
      if (confirmed === true) void this.store.resetDemo().then((workspace) => {
        if (workspace) {
          this.form.patchValue({ name: workspace.name, currency: workspace.currency, dueDay: workspace.billing.dueDay });
          this.toasts.show('Demo data reset.', 'success');
        }
      });
    });
  }
}
