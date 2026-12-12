import { ChangeDetectionStrategy, Component, forwardRef, input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

import { FileMetadata } from './form.types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'ui-file-picker',
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => UiFilePickerComponent), multi: true }],
  template: `<label class="ui-file-picker" [attr.for]="id()"><span>{{ label() }}</span><input [id]="id()" type="file" [accept]="accept()" [disabled]="disabled" (change)="handleChange($event)" (blur)="onTouched()" />@if (value) { <small>{{ value.name }} · {{ value.size }} bytes</small> }</label>`,
})
export class UiFilePickerComponent implements ControlValueAccessor {
  readonly id = input.required<string>();
  readonly label = input('Choose a file');
  readonly accept = input('');
  value: FileMetadata | null = null;
  disabled = false;
  private change: (value: FileMetadata | null) => void = () => undefined;
  protected onTouched: () => void = () => undefined;
  writeValue(value: FileMetadata | null): void { this.value = value; }
  registerOnChange(change: (value: FileMetadata | null) => void): void { this.change = change; }
  registerOnTouched(touched: () => void): void { this.onTouched = touched; }
  setDisabledState(disabled: boolean): void { this.disabled = disabled; }
  protected handleChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    this.value = file ? { name: file.name, type: file.type, size: file.size } : null;
    this.change(this.value);
  }
}
