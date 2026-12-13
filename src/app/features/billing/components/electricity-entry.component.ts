import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';
import { firstValueFrom } from 'rxjs';

import { UI_DRAWER_REF, UiButtonComponent, UiFormFieldComponent, UiInputComponent } from '@shared/ui';
import { BillingApi } from '../api/billing.api';
import { formatInr } from '@core/utils';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-electricity-entry',
  imports: [ReactiveFormsModule, UiButtonComponent, UiFormFieldComponent, UiInputComponent],
  template: `
    <aside class="electricity-drawer" role="dialog" aria-modal="true" aria-label="Room electricity entry">
      <header><h2>Room electricity</h2><button type="button" (click)="close()" aria-label="Close">×</button></header>
      <form [formGroup]="form" (ngSubmit)="save()" novalidate>
        <ui-form-field label="Property ID" forId="electricity-property"><ui-input id="electricity-property" formControlName="propertyId" /></ui-form-field>
        <ui-form-field label="Room ID" forId="electricity-room"><ui-input id="electricity-room" formControlName="roomId" /></ui-form-field>
        <ui-form-field label="Period" forId="electricity-period"><ui-input id="electricity-period" type="text" formControlName="period" /></ui-form-field>
        <ui-form-field label="Total amount" forId="electricity-total"><ui-input id="electricity-total" type="number" formControlName="total" /></ui-form-field>
        @if (preview()) { <p class="electricity-preview">{{ preview() }}</p> }
        <footer><ui-button variant="secondary" type="button" (click)="close()">Cancel</ui-button><ui-button type="submit">Save entry</ui-button></footer>
      </form>
    </aside>
  `,
  styles: [`.electricity-drawer { height:100%; background:var(--color-surface); color:var(--color-text); }.electricity-drawer header{display:flex;align-items:center;justify-content:space-between;min-height:64px;border-bottom:1px solid var(--color-border);padding:0 1.25rem}.electricity-drawer header h2{margin:0;font-size:1.125rem}.electricity-drawer header button{width:2.75rem;height:2.75rem;border:0;background:transparent;color:var(--color-text-muted);font-size:1.5rem}.electricity-drawer form{display:grid;gap:1.125rem;padding:1.25rem}.electricity-drawer footer{display:flex;justify-content:flex-end;gap:.75rem;border-top:1px solid var(--color-border);padding-top:1rem}.electricity-preview{border-radius:var(--radius-md);background:var(--color-brand-soft);color:var(--color-brand-text);margin:0;padding:.75rem}`],
})
export class ElectricityEntryComponent {
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  private readonly api = inject(BillingApi);
  readonly form = new FormGroup({
    propertyId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    roomId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    period: new FormControl('2026-12', { nonNullable: true, validators: [Validators.required] }),
    total: new FormControl(0, { nonNullable: true, validators: [Validators.min(0)] }),
  });
  close(): void { this.ref.dispose(); }
  preview(): string {
    const total = this.form.controls.total.value;
    return total > 0 ? `Estimated room entry: ${formatInr(total)}. Shares are calculated when saved.` : '';
  }
  async save(): Promise<void> {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    await firstValueFrom(this.api.enterElectricity(value.propertyId, value.roomId, value.period, value.total));
    this.close();
  }
}
