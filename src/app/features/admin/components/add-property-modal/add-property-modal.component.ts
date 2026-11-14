import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NewPropertyInput } from '../../models/admin.models';

@Component({
  selector: 'app-add-property-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './add-property-modal.component.html'
})
export class AddPropertyModalComponent {
  @Input() isOpen = false;
  @Output() closed = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<NewPropertyInput>();

  private readonly formBuilder = inject(FormBuilder);

  readonly propertyForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    city: ['', [Validators.required, Validators.minLength(2)]],
    address: ['', [Validators.required, Validators.minLength(8)]],
    manager: ['', [Validators.required, Validators.minLength(3)]],
    floors: [1, [Validators.required, Validators.min(1), Validators.max(50)]],
    monthlyRent: [10000, [Validators.required, Validators.min(1)]]
  });

  isInvalid(controlName: keyof typeof this.propertyForm.controls): boolean {
    const control = this.propertyForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  submit(): void {
    if (this.propertyForm.invalid) {
      this.propertyForm.markAllAsTouched();
      return;
    }

    this.submitted.emit(this.propertyForm.getRawValue());
    this.propertyForm.reset({ name: '', city: '', address: '', manager: '', floors: 1, monthlyRent: 10000 });
  }

  close(): void {
    this.closed.emit();
  }
}
