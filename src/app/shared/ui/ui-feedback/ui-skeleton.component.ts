import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-skeleton', template: `<span class="ui-skeleton" [class]="'ui-skeleton--' + shape()" [style.width]="width()" aria-hidden="true"></span>` })
export class UiSkeletonComponent {
  readonly shape = input<'text' | 'circle' | 'block'>('text');
  readonly width = input('100%');
}
