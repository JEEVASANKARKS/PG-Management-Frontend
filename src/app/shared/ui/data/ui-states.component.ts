import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-empty-state',
  template: `<div class="ui-empty-state" role="status"><strong>{{ title() }}</strong><p>{{ description() }}</p><ng-content></ng-content></div>`,
})
export class UiEmptyStateComponent {
  readonly title = input('Nothing found');
  readonly description = input('Try changing your filters or search.');
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-error-state',
  template: `<div class="ui-error-state" role="alert"><strong>{{ title() }}</strong><p>{{ description() }}</p><button type="button" (click)="retry.emit()">Retry</button></div>`,
})
export class UiErrorStateComponent {
  readonly title = input('Could not load data');
  readonly description = input('Please try again.');
  readonly retry = output<void>();
}
