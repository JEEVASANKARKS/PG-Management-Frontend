import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { Toast, ToastService } from './toast.service';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-toast-host', template: `<div class="ui-toast-host" aria-live="polite" aria-atomic="false">@for (toast of toasts(); track toast.id) { <div class="ui-toast" [class]="'ui-toast--' + toast.type" role="status"><span>{{ toast.message }}</span>@if (toast.actionLabel) { <button type="button" (click)="runAction(toast)">{{ toast.actionLabel }}</button> }<button type="button" aria-label="Dismiss notification" (click)="dismiss(toast.id)">×</button></div> }</div>` })
export class UiToastHostComponent {
  private readonly service = inject(ToastService);
  protected readonly toasts = this.service.toasts;
  protected dismiss(id: number): void { this.service.dismiss(id); }
  protected runAction(toast: Toast): void { this.service.runAction(toast); }
}
