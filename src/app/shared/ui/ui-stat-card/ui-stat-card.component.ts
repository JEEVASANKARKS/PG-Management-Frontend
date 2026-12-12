import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { UiTone } from '../ui.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-stat-card',
  template: `<article class="ui-stat-card"><div class="ui-stat-heading"><span class="type-caption">{{ label() }}</span><span class="ui-stat-dot" [class]="'ui-stat-dot--' + tone()" aria-hidden="true"></span></div><strong class="ui-stat-value tabular-nums">{{ value() }}</strong>@if (delta()) { <p class="ui-stat-delta" [class]="'ui-stat-delta--' + trend()">{{ delta() }}</p> }<div class="ui-stat-sparkline"><ng-content></ng-content></div></article>`,
})
export class UiStatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly delta = input('');
  readonly trend = input<'up' | 'down' | 'neutral'>('neutral');
  readonly tone = input<UiTone>('brand');
}
