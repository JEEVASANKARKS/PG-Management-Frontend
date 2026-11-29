import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { FoodPackage, NewPropertyInput, Property, PropertyApiStatus, PropertyUtility } from '../../models/admin.models';

interface PropertyManagerOption {
  id: number;
  name: string;
  contactNumber?: string;
}

@Component({
  selector: 'app-add-property-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './add-property-modal.component.html'
})
export class AddPropertyModalComponent implements OnChanges {
  @Input() isOpen = false;
  @Input() property: Property | null = null;
  @Input() enableManagers = true;
  @Input() availableManagers: PropertyManagerOption[] = [];
  @Input() availableUtilities: PropertyUtility[] = [];
  @Input() availableFoodPackages: FoodPackage[] = [];
  @Output() closed = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<NewPropertyInput>();

  private readonly formBuilder = inject(FormBuilder);
  readonly statuses: PropertyApiStatus[] = ['ACTIVE', 'INACTIVE', 'IN_PROGRESS', 'PAUSED'];
  selectedUtilityIds: number[] = [];

  readonly propertyForm = this.formBuilder.group({
    propertyName: ['', [Validators.required, Validators.minLength(3)]],
    addressLine1: ['', [Validators.required, Validators.minLength(3)]],
    addressLine2: [''],
    city: ['', [Validators.required, Validators.minLength(2)]],
    state: ['', [Validators.required, Validators.minLength(2)]],
    pincode: ['', [Validators.required, Validators.minLength(3)]],
    managerId: [null as number | null],
    foodPackageId: [''],
    totalFloors: [1, [Validators.required, Validators.min(1)]],
    totalRooms: [0, [Validators.required, Validators.min(0)]],
    totalCapacity: [0, [Validators.required, Validators.min(0)]],
    status: ['ACTIVE' as PropertyApiStatus, [Validators.required]]
  });

  get isEdit(): boolean {
    return this.property !== null;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['isOpen']?.currentValue || changes['property']) && this.isOpen) this.resetForm();
  }

  isInvalid(controlName: keyof typeof this.propertyForm.controls): boolean {
    const control = this.propertyForm.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  isUtilitySelected(utilityId: number): boolean {
    return this.selectedUtilityIds.includes(utilityId);
  }

  toggleUtility(utilityId: number): void {
    this.selectedUtilityIds = this.isUtilitySelected(utilityId)
      ? this.selectedUtilityIds.filter((id) => id !== utilityId)
      : [...this.selectedUtilityIds, utilityId];
  }

  submit(): void {
    if (this.propertyForm.invalid) {
      this.propertyForm.markAllAsTouched();
      return;
    }
    const value = this.propertyForm.getRawValue();
    this.submitted.emit({
      propertyName: value.propertyName ?? '',
      addressLine1: value.addressLine1 ?? '',
      addressLine2: value.addressLine2 ?? '',
      city: value.city ?? '',
      state: value.state ?? '',
      pincode: value.pincode ?? '',
      managerId: this.enableManagers ? value.managerId ?? null : null,
      totalFloors: value.totalFloors ?? 1,
      totalRooms: value.totalRooms ?? 0,
      totalCapacity: value.totalCapacity ?? 0,
      status: value.status as PropertyApiStatus,
      utilityIds: this.selectedUtilityIds,
      foodPackageId: value.foodPackageId || null
    });
  }

  close(): void {
    this.closed.emit();
  }

  private resetForm(): void {
    const property = this.property;
    this.propertyForm.reset({
      propertyName: property?.name ?? '',
      addressLine1: property?.addressLine1 ?? property?.address ?? '',
      addressLine2: property?.addressLine2 ?? '',
      city: property?.city ?? '',
      state: property?.state ?? '',
      pincode: property?.pincode ?? '',
      managerId: property?.managerId ?? null,
      foodPackageId: property?.foodPackageId ?? '',
      totalFloors: property?.floors ?? 1,
      totalRooms: property?.rooms ?? 0,
      totalCapacity: property?.totalCapacity ?? 0,
      status: property?.status === 'Active' ? 'ACTIVE' : property?.status === 'Inactive' ? 'INACTIVE' : property?.status === 'In progress' ? 'IN_PROGRESS' : property?.status === 'Paused' ? 'PAUSED' : 'ACTIVE'
    });
    this.selectedUtilityIds = property?.utilityIds ?? [];
  }
}
