import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-spinner', template: `<span class="ui-spinner" role="status"><span class="sr-only">{{ label() }}</span></span>` })
export class UiSpinnerComponent {
  readonly label = input('Loading');
}
