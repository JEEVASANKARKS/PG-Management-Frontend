import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-form-field',
  template: `<div class="ui-form-field" [class.ui-form-field--error]="error()"><label [attr.for]="forId()"><span>{{ label() }}</span>@if (required()) { <span aria-hidden="true">*</span> }</label><div class="ui-form-control"><ng-content></ng-content></div>@if (error()) { <p class="ui-form-error" role="alert">{{ error() }}</p> } @else if (hint()) { <p class="ui-form-hint" [id]="hintId()">{{ hint() }}</p> }</div>`,
})
export class UiFormFieldComponent {
  readonly label = input.required<string>();
  readonly forId = input.required<string>();
  readonly hint = input('');
  readonly error = input('');
  readonly required = input(false);
  readonly hintId = input('');
}
