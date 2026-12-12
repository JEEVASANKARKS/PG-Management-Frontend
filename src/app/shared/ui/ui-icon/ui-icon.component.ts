import { ChangeDetectionStrategy, Component, input } from '@angular/core';

const ICON_PATHS: Record<string, string> = {
  check: 'M5 12.5 9 16l10-10',
  menu: 'M4 6h16M4 12h16M4 18h16',
  x: 'm6 6 12 12M18 6 6 18',
};

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-icon',
  template: '<svg [attr.aria-hidden]="true" [attr.viewBox]="\'0 0 24 24\'" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path [attr.d]="path()" /></svg>',
})
export class UiIconComponent {
  readonly name = input.required<string>();
  protected readonly path = () => ICON_PATHS[this.name()] ?? ICON_PATHS['x'];
}
