import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-dashboard-page',
  templateUrl: './tpl-dashboard-page.component.html',
  styleUrl: './page-template.css',
})
export class TplDashboardPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-list-page',
  templateUrl: './tpl-list-page.component.html',
  styleUrl: './page-template.css',
})
export class TplListPageComponent {
  readonly loading = input(false);
  readonly empty = input(false);
  readonly error = input(false);
  readonly selectedCount = input(0);
  readonly retry = output<void>();
  readonly clearSelection = output<void>();
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-detail-page',
  imports: [RouterLink],
  templateUrl: './tpl-detail-page.component.html',
  styleUrl: './page-template.css',
})
export class TplDetailPageComponent {
  readonly backLabel = input('Back');
  readonly backLink = input('/');
  readonly status = input<string>();
  readonly statusTone = input<'neutral' | 'brand' | 'success' | 'warning' | 'danger'>('neutral');
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-form-page',
  template: `<main class="tpl-form"><header><ng-content select="[title]"></ng-content></header><div class="tpl-form-content"><ng-content></ng-content></div><footer class="tpl-form-actions"><ng-content select="[actions]"></ng-content></footer></main>`,
})
export class TplFormPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-occupancy-page',
  template: `<main class="tpl-occupancy"><header><ng-content select="[title]"></ng-content></header><ng-content select="[filters]"></ng-content><ng-content select="[legend]"></ng-content><section><ng-content></ng-content></section></main>`,
})
export class TplOccupancyPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-settings-page',
  template: `<main class="tpl-settings"><aside><ng-content select="[navigation]"></ng-content></aside><section><ng-content></ng-content></section></main>`,
})
export class TplSettingsPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-state-page',
  template: `<main class="tpl-state"><ng-content></ng-content></main>`,
})
export class TplStatePageComponent {}
