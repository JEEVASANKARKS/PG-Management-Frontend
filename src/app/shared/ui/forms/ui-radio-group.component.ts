import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { UiOption } from './form.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-radio-group',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiRadioGroupComponent), multi: true }],
  template: `<div class="ui-radio-group" role="radiogroup" [attr.aria-label]="label()">@for (option of options(); track option.value) { <label class="ui-check-label"><input type="radio" [name]="name()" [value]="option.value" [checked]="value === option.value" [disabled]="disabled || option.disabled" (change)="handleChange(option.value)" (blur)="onTouched()" /><span>{{ option.label }}</span></label> }</div>`,
})
export class UiRadioGroupComponent implements ControlValueAccessor {
  readonly name = input.required<string>();
  readonly label = input.required<string>();
  readonly options = input<UiOption[]>([]);
  value = '';
  disabled = false;
  private change: (value: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  writeValue(value: string | null): void { this.value = value ?? ''; }
  registerOnChange(change: (value: string) => void): void { this.change = change; }
  registerOnTouched(touched: () => void): void { this.onTouched = touched; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  protected handleChange(value: string): void { this.value = value; this.change(value); }
}
