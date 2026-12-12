import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-money-input',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiMoneyInputComponent), multi: true }],
  template: `<div class="ui-input-wrap"><span class="ui-input-affix">₹</span><input class="ui-input ui-money-input" [id]="id()" inputmode="decimal" [placeholder]="placeholder()" [value]="displayValue" [disabled]="disabled" [attr.aria-label]="label()" (input)="handleInput($event)" (blur)="onTouched()" /></div>`,
})
export class UiMoneyInputComponent implements ControlValueAccessor {
  readonly id = input.required<string>();
  readonly label = input('Amount');
  readonly placeholder = input('0.00');
  displayValue = '';
  disabled = false;
  private change: (value: number | null) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  writeValue(value: number | null): void { this.displayValue = value === null || value === undefined ? '' : (value / 100).toFixed(2); }
  registerOnChange(change: (value: number | null) => void): void { this.change = change; }
  registerOnTouched(touched: () => void): void { this.onTouched = touched; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  protected handleInput(event: Event): void {
    this.displayValue = (event.target as HTMLInputElement).value;
    const parsed = Number(this.displayValue);
    this.change(this.displayValue.trim() === '' || Number.isNaN(parsed) ? null : Math.round(parsed * 100));
  }
}
