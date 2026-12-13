import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

import { Package } from '@core/models';

export interface ApprovalDialogData {
  mode: 'approve' | 'reject';
  title: string;
  message: string;
  packages?: Package[];
  defaultPackageId?: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-approval-dialog',
  imports: [FormsModule],
  template: `
    <section class="ui-dialog" role="alertdialog" aria-modal="true">
      <header><h2>{{ data.title }}</h2><button type="button" class="ui-icon-button" aria-label="Close" (click)="close()">×</button></header>
      <div class="ui-dialog-body">
        <p>{{ data.message }}</p>
        @if (data.mode === 'approve' && data.packages?.length) {
          <label class="approval-dialog-field">Package for new beds
            <select class="ui-select" [(ngModel)]="packageId">@for (item of data.packages ?? []; track item.id) { <option [value]="item.id">{{ item.name }}</option> }</select>
          </label>
        }
        @if (data.mode === 'reject') {
          <label class="approval-dialog-field">Rejection reason
            <textarea class="ui-textarea" [(ngModel)]="reason" rows="3"></textarea>
          </label>
        }
      </div>
      <footer>
        <button type="button" class="ui-button ui-button--secondary ui-button--md" (click)="close()">Cancel</button>
        <button type="button" class="ui-button ui-button--md" [disabled]="data.mode === 'reject' && !reason.trim()" (click)="confirm()">{{ data.mode === 'approve' ? 'Approve' : 'Reject' }}</button>
      </footer>
    </section>
  `,
})
export class ApprovalDialogComponent {
  readonly data = inject(DIALOG_DATA) as ApprovalDialogData;
  private readonly ref = inject(DialogRef);
  packageId = this.data.defaultPackageId ?? this.data.packages?.[0]?.id ?? '';
  reason = '';
  close(): void { this.ref.close(); }
  confirm(): void { this.ref.close({ packageId: this.packageId, reason: this.reason }); }
}
