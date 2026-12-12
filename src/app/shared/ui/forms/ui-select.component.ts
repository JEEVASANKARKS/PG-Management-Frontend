import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { UiOption } from './form.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-select',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiSelectComponent), multi: true }],
  template: `<select class="ui-select" [id]="id()" [value]="value" [disabled]="disabled" [attr.aria-describedby]="describedBy()" (change)="handleChange($event)" (blur)="onTouched()"><option value="">{{ placeholder() }}</option>@for (option of options(); track option.value) { <option [value]="option.value" [disabled]="option.disabled">{{ option.label }}</option> }</select>`,
})
export class UiSelectComponent implements ControlValueAccessor {
  readonly id = input.required<string>();
  readonly options = input<UiOption[]>([]);
  readonly placeholder = input('Select an option');
  readonly searchable = input(false);
  readonly describedBy = input('');
  value = '';
  disabled = false;
  private change: (value: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  writeValue(value: string | null): void { this.value = value ?? ''; }
  registerOnChange(change: (value: string) => void): void { this.change = change; }
  registerOnTouched(touched: () => void): void { this.onTouched = touched; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  protected handleChange(event: Event): void { this.value = (event.target as HTMLSelectElement).value; this.change(this.value); }
}
