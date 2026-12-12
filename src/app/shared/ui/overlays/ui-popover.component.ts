import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

@Component({ changeDetection: ChangeDetectionStrategy.OnPush, selector: 'ui-popover', template: `<span class="ui-popover-wrap"><button type="button" class="ui-button ui-button--secondary ui-button--md" [attr.aria-expanded]="open()" (click)="toggle()">{{ trigger() }}</button>@if (open()) { <div class="ui-popover" role="dialog"><ng-content></ng-content></div> }</span>` })
export class UiPopoverComponent {
  readonly trigger = input('Open popover');
  protected readonly open = signal(false);
  protected toggle(): void { this.open.update((value) => !value); }
}
