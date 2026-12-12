import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-input',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiInputComponent), multi: true }],
  template: `<div class="ui-input-wrap">@if (prefix()) { <span class="ui-input-affix">{{ prefix() }}</span> }<input class="ui-input" [id]="id()" [type]="type()" [placeholder]="placeholder()" [value]="value" [disabled]="disabled" [attr.aria-describedby]="describedBy()" (input)="handleInput($event)" (blur)="onTouched()" />@if (suffix()) { <span class="ui-input-affix">{{ suffix() }}</span> }</div>`,
})
export class UiInputComponent implements ControlValueAccessor {
  readonly id = input.required<string>();
  readonly type = input<'text' | 'email' | 'tel' | 'number' | 'password'>('text');
  readonly placeholder = input('');
  readonly prefix = input('');
  readonly suffix = input('');
  readonly describedBy = input('');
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
