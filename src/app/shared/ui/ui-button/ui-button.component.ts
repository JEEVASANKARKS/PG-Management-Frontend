import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { UiButtonSize, UiButtonVariant } from '../ui.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-button',
  template: `
    <button class="ui-button" [class]="classes()" [attr.type]="type()" [disabled]="disabled() || loading()" [attr.aria-busy]="loading()">
      <span class="ui-button-icon"><ng-content select="[uiButtonIcon]"></ng-content></span>
      @if (loading()) { <span class="ui-button-spinner" aria-hidden="true"></span> }
      <span><ng-content></ng-content></span>
    </button>
  `,
})
export class UiButtonComponent {
  readonly variant = input<UiButtonVariant>('primary');
  readonly size = input<UiButtonSize>('md');
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  protected readonly classes = computed(() => `ui-button--${this.variant()} ui-button--${this.size()}`);
}
