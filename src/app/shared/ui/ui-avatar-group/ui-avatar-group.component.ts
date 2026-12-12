import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-avatar-group',
  template: `<div class="ui-avatar-group" [attr.aria-label]="label()"><ng-content></ng-content><span class="ui-avatar-group-more">+{{ extra() }}</span></div>`,
})
export class UiAvatarGroupComponent {
  readonly label = input('People');
  readonly extra = input(0);
}
