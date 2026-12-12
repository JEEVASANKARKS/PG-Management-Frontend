import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-tooltip', template: `<span class="ui-tooltip-wrap"><ng-content></ng-content><span class="ui-tooltip-content" role="tooltip">{{ text() }}</span></span>` })
export class UiTooltipComponent {
  readonly text = input.required<string>();
}
