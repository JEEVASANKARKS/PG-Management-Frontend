import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiKeyValue } from './ui-key-value.types';
import { UiStepperItem, UiTimelineItem } from './ui-data.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-stepper',
  template: `
    <ol class="ui-stepper" aria-label="Progress">
      @for (item of items(); track item.label; let index = $index) {
        <li [class.ui-step-active]="item.active" [class.ui-step-complete]="item.complete" [attr.aria-current]="item.active ? 'step' : null">
          <span>{{ item.complete ? '✓' : index + 1 }}</span><div><strong>{{ item.label }}</strong>@if (item.description) { <small>{{ item.description }}</small> }</div>
        </li>
      }
    </ol>
  `,
})
export class UiStepperComponent {
  readonly items = input<UiStepperItem[]>([]);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-timeline',
  template: `
    <ol class="ui-timeline">
      @for (item of items(); track item.at + item.title) {
        <li><span [class]="'ui-timeline-dot ui-timeline-dot--' + (item.tone ?? 'neutral')"></span><div><time>{{ item.at }}</time><strong>{{ item.title }}</strong>@if (item.detail) { <p>{{ item.detail }}</p> }</div></li>
      }
    </ol>
  `,
})
export class UiTimelineComponent {
  readonly items = input<UiTimelineItem[]>([]);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-breadcrumb',
  template: `<nav class="ui-breadcrumb" aria-label="Breadcrumb"><ol><ng-content></ng-content></ol></nav>`,
})
export class UiBreadcrumbComponent {}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-key-value',
  template: `<dl class="ui-key-value">@for (item of items(); track item.label) { <div><dt>{{ item.label }}</dt><dd>{{ item.value }}</dd></div> }</dl>`,
})
export class UiKeyValueComponent {
  readonly items = input<UiKeyValue[]>([]);
}
