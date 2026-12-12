import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-date-input',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiDateInputComponent), multi: true }],
  template: `<input class="ui-input" [id]="id()" type="date" [value]="value" [disabled]="disabled" [attr.aria-label]="label()" (input)="handleInput($event)" (blur)="onTouched()" />`,
})
export class UiDateInputComponent implements ControlValueAccessor {
  readonly id = input.required<string>();
  readonly label = input('Date');
  value = '';
  disabled = false;
  private change: (value: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  writeValue(value: string | null): void { this.value = value ?? ''; }
  registerOnChange(change: (value: string) => void): void { this.change = change; }
  registerOnTouched(touched: () => void): void { this.onTouched = touched; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  protected handleInput(event: Event): void { this.value = (event.target as HTMLInputElement).value; this.change(this.value); }
}
