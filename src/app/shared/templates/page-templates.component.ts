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
  templateUrl: './tpl-form-page.component.html',
  styleUrl: './page-template.css',
})
export class TplFormPageComponent {
  readonly wizard = input(false);
  readonly pending = input(false);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-occupancy-page',
  templateUrl: './tpl-occupancy-page.component.html',
  styleUrl: './page-template.css',
})
export class TplOccupancyPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-settings-page',
  templateUrl: './tpl-settings-page.component.html',
  styleUrl: './page-template.css',
})
export class TplSettingsPageComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-state-page',
  templateUrl: './tpl-state-page.component.html',
  styleUrl: './page-template.css',
})
export class TplStatePageComponent {
  readonly kind = input<'empty' | 'error' | '403' | '404' | 'maintenance'>('empty');
  readonly title = input('Nothing here');
  readonly description = input('');
  readonly retryLabel = input('Retry');
  readonly retry = output<void>();
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tpl-auth',
  templateUrl: './tpl-auth.component.html',
  styleUrl: './page-template.css',
})
export class TplAuthComponent {}
