import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

export interface UiConfirmData { title: string; message: string; confirmLabel?: string; typedConfirmation?: string; }

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, imports: [FormsModule], selector: 'ui-confirm-dialog', template: `<section class="ui-dialog ui-dialog--danger" role="alertdialog" aria-modal="true"><header><h2>{{ data.title }}</h2><button type="button" class="ui-icon-button" aria-label="Close dialog" (click)="close(false)">×</button></header><div class="ui-dialog-body"><p>{{ data.message }}</p>@if (data.typedConfirmation) { <label class="ui-confirm-field">Type <strong>{{ data.typedConfirmation }}</strong> to continue<input class="ui-input" [(ngModel)]="typedValue" [placeholder]="data.typedConfirmation" /></label> }</div><footer><button type="button" class="ui-button ui-button--secondary ui-button--md" (click)="close(false)">Cancel</button><button type="button" class="ui-button ui-button--danger ui-button--md" [disabled]="!canConfirm()" (click)="close(true)">{{ data.confirmLabel ?? 'Confirm' }}</button></footer></section>` })
export class UiConfirmDialogComponent {
  protected readonly data = inject(DIALOG_DATA) as UiConfirmData;
  protected typedValue = '';
  private readonly ref = inject(DialogRef<boolean>);
  protected canConfirm(): boolean { return !this.data.typedConfirmation || this.typedValue === this.data.typedConfirmation; }
  protected close(result: boolean): void { this.ref.close(result); }
}
