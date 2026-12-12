import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-card',
  template: `<article class="ui-card"><header class="ui-card-header"><ng-content select="[uiCardHeader]"></ng-content></header><div class="ui-card-body"><ng-content></ng-content></div><footer class="ui-card-footer"><ng-content select="[uiCardFooter]"></ng-content></footer></article>`,
})
export class UiCardComponent {}
