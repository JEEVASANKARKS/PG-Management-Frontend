import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-textarea',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiTextareaComponent), multi: true }],
  template: `<textarea class="ui-textarea" [id]="id()" [rows]="rows()" [placeholder]="placeholder()" [value]="value" [disabled]="disabled" [attr.aria-describedby]="describedBy()" (input)="handleInput($event)" (blur)="onTouched()"></textarea>`,
})
export class UiTextareaComponent implements ControlValueAccessor {
  readonly id = input.required<string>();
  readonly rows = input(4);
  readonly placeholder = input('');
  readonly describedBy = input('');
  value = '';
  disabled = false;
  private change: (value: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  writeValue(value: string | null): void { this.value = value ?? ''; }
  registerOnChange(change: (value: string) => void): void { this.change = change; }
  registerOnTouched(touched: () => void): void { this.onTouched = touched; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  protected handleInput(event: Event): void { this.value = (event.target as HTMLTextAreaElement).value; this.change(this.value); }
}
