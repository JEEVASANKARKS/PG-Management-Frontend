import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-checkbox',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiCheckboxComponent), multi: true }],
  template: `<label class="ui-check-label"><input type="checkbox" [id]="id()" [checked]="value" [disabled]="disabled" (change)="handleChange($event)" (blur)="onTouched()" /><span>{{ label() }}</span></label>`,
})
export class UiCheckboxComponent implements ControlValueAccessor {
  readonly id = input.required<string>();
  readonly label = input.required<string>();
  value = false;
  disabled = false;
  private change: (value: boolean) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  writeValue(value: boolean | null): void { this.value = value ?? false; }
  registerOnChange(change: (value: boolean) => void): void { this.change = change; }
  registerOnTouched(touched: () => void): void { this.onTouched = touched; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  protected handleChange(event: Event): void { this.value = (event.target as HTMLInputElement).checked; this.change(this.value); }
}
