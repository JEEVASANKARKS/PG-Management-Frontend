import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-divider', template: `<hr class="ui-divider" [attr.aria-orientation]="orientation()" />` })
export class UiDividerComponent {
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
}
