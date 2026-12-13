import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { UiTabItem } from './ui-data.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-tabs',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="ui-tabs" aria-label="Tabs">
      @for (tab of tabs(); track tab.value ?? tab.link ?? tab.label) {
        @if (tab.link) {
          <a [routerLink]="tab.link" routerLinkActive="ui-tab-active" [attr.aria-disabled]="tab.disabled || null">{{ tab.label }}@if (tab.badge) { <span>{{ tab.badge }}</span> }</a>
        } @else {
          <button type="button" [class.ui-tab-active]="tab.value === active()" [attr.aria-selected]="tab.value === active()" [disabled]="tab.disabled" (click)="selectTab(tab.value)">{{ tab.label }}@if (tab.badge) { <span>{{ tab.badge }}</span> }</button>
        }
      }
    </nav>
  `,
})
export class UiTabsComponent {
  readonly tabs = input<UiTabItem[]>([]);
  readonly active = input<string>();
  readonly activeChange = output<string>();

  selectTab(value?: string): void {
    if (value) this.activeChange.emit(value);
  }
}
