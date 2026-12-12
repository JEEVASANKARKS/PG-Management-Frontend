import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import { UiIconComponent } from '../ui-icon/ui-icon.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UiIconComponent],
  selector: 'ui-icon-button',
  template: `<button class="ui-icon-button" type="button" [attr.aria-label]="label()" [attr.title]="label()" [disabled]="disabled()"><ui-icon [name]="icon()" /></button>`,
})
export class UiIconButtonComponent {
  readonly icon = input.required<string>();
  readonly label = input.required<string>();
  readonly disabled = input(false);
}
