import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { UiTone } from '../ui.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-badge',
  template: `<span class="ui-badge" [class]="'ui-badge--' + tone()"><ng-content></ng-content></span>`,
})
export class UiBadgeComponent {
  readonly tone = input<UiTone>('neutral');
}
