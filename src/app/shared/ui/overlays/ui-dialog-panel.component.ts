import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

export interface UiDialogData { title: string; message?: string; confirmLabel?: string; }

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-dialog-panel', template: `<section class="ui-dialog" role="dialog" aria-modal="true" [attr.aria-labelledby]="titleId"><header><h2 [id]="titleId">{{ data.title }}</h2><button type="button" class="ui-icon-button" aria-label="Close dialog" (click)="close()">×</button></header><div class="ui-dialog-body"><p>{{ data.message }}</p><ng-content></ng-content></div><footer><button type="button" class="ui-button ui-button--secondary ui-button--md" (click)="close()">{{ data.confirmLabel ?? 'Close' }}</button></footer></section>` })
export class UiDialogPanelComponent {
  protected readonly data = inject(DIALOG_DATA) as UiDialogData;
  private readonly ref = inject(DialogRef);
  protected readonly titleId = `dialog-title-${Math.random().toString(36).slice(2)}`;
  protected close(): void { this.ref.close(); }
}
