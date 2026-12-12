import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-search-input',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiSearchInputComponent), multi: true }],
  template: `<div class="ui-search-wrap"><span aria-hidden="true">⌕</span><input class="ui-input" type="search" [id]="id()" [placeholder]="placeholder()" [value]="value" [disabled]="disabled" [attr.aria-label]="label()" (input)="handleInput($event)" (blur)="onTouched()" /></div>`,
})
export class UiSearchInputComponent implements ControlValueAccessor {
  readonly id = input.required<string>();
  readonly label = input('Search');
  readonly placeholder = input('Search');
  value = '';
  disabled = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private change: (value: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  writeValue(value: string | null): void { this.value = value ?? ''; }
  registerOnChange(change: (value: string) => void): void { this.change = change; }
  registerOnTouched(touched: () => void): void { this.onTouched = touched; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  protected handleInput(event: Event): void {
    this.value = (event.target as HTMLInputElement).value;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.change(this.value), 300);
  }
}
