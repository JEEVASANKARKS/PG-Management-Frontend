import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-progress', template: `<div class="ui-progress" role="progressbar" [attr.aria-label]="label()" [attr.aria-valuenow]="value()" aria-valuemin="0" aria-valuemax="100"><span [style.width.%]="value()"></span></div>` })
export class UiProgressComponent {
  readonly value = input(0);
  readonly label = input('Progress');
}
