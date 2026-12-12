import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { UiTone } from '../ui.types';

const STATUS_TONES: Record<string, UiTone> = {
  active: 'success', paid: 'success', approved: 'success', available: 'success',
  pending: 'warning', onboarding: 'warning', draft: 'warning',
  rejected: 'danger', overdue: 'danger', inactive: 'danger', info: 'info',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-status-chip',
  template: `<span class="ui-status-chip" [class]="'ui-status-chip--' + tone()"><span class="ui-status-dot" aria-hidden="true"></span>{{ label() }}</span>`,
})
export class UiStatusChipComponent {
  readonly status = input.required<string>();
  readonly label = input<string>();
  protected readonly tone = computed<UiTone>(() => STATUS_TONES[this.status()] ?? 'neutral');
}
