import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { OverlayRef } from '@angular/cdk/overlay';

import { UI_DRAWER_REF, UiKeyValueComponent, UiKeyValue } from '@shared/ui';
import { ApprovalsStore } from '../store/approvals.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-approval-detail',
  imports: [UiKeyValueComponent],
  template: `
    <aside class="approval-detail" role="dialog" aria-modal="true" aria-label="Change request details">
      <header><h2>Request details</h2><button type="button" (click)="close()" aria-label="Close">×</button></header>
      @if (store.selected(); as request) {
        <div class="approval-detail-body">
          <ui-key-value [items]="details()" />
          <section><h3>Payload</h3><dl>@for (entry of payloadEntries(); track entry[0]) { <div><dt>{{ entry[0] }}</dt><dd>{{ entry[1] }}</dd></div> }</dl></section>
        </div>
      }
    </aside>
  `,
  styleUrl: './approval-detail.component.css',
})
export class ApprovalDetailComponent {
  readonly store = inject(ApprovalsStore);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  close(): void { this.ref.dispose(); }
  details(): UiKeyValue[] {
    const request = this.store.selected();
    return request ? [
      { label: 'Type', value: request.type },
      { label: 'Status', value: request.status },
      { label: 'Property', value: request.propertyId },
      { label: 'Requester', value: request.requestedBy },
      { label: 'Created', value: request.createdAt },
    ] : [];
  }
  payloadEntries(): [string, string][] {
    const request = this.store.selected();
    if (!request) return [];
    return Object.entries(request.payload).map(([key, value]) => [key, Array.isArray(value) ? value.join(', ') : String(value ?? '')]);
  }
}
