import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { AuthService } from '@core/auth';
import { UI_DRAWER_REF, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiOption } from '@shared/ui';
import { SpacesStore } from '../store/spaces.store';
import { validateBed, validateFloor, validateRoom } from '../models/spaces.validators';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-space-form-drawer',
  imports: [ReactiveFormsModule, UiButtonComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent],
  templateUrl: './space-form-drawer.component.html',
  styleUrl: './space-form-drawer.component.css',
})
export class SpaceFormDrawerComponent {
  readonly store = inject(SpacesStore);
  readonly auth = inject(AuthService);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  readonly roomTypes: UiOption[] = [
    { value: 'single', label: 'Single' }, { value: 'double', label: 'Double' },
    { value: 'triple', label: 'Triple' }, { value: 'dorm', label: 'Dorm' },
  ];
  readonly actionTitle = computed(() => this.store.action() === 'floor' ? 'Add floor' : this.store.action() === 'room' ? 'Add room' : 'Add bed');
  readonly form = new FormGroup({
    label: new FormControl('', { nonNullable: true }),
    level: new FormControl(1, { nonNullable: true, validators: [Validators.min(1)] }),
    floorId: new FormControl('', { nonNullable: true }),
    roomId: new FormControl('', { nonNullable: true }),
    name: new FormControl('', { nonNullable: true }),
    type: new FormControl<'single' | 'double' | 'triple' | 'dorm'>('double', { nonNullable: true }),
    capacity: new FormControl(2, { nonNullable: true, validators: [Validators.min(1)] }),
    amenities: new FormControl('', { nonNullable: true }),
    bedLabels: new FormControl('', { nonNullable: true }),
  });
  readonly roomOptions = computed<UiOption[]>(() => this.store.floors().flatMap((floor) =>
    floor.rooms.map((room) => ({ value: room.id, label: `${floor.label} — ${room.name}` })),
  ));

  floorOptions(): UiOption[] {
    return this.store.floors().map((floor) => ({ value: floor.id, label: floor.label }));
  }

  close(): void { this.ref.dispose(); }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    if (this.store.action() === 'floor') {
      if (Object.keys(validateFloor(value.label, value.level)).length) return;
      await this.store.addFloor(value.label || `Floor ${value.level}`, value.level);
    } else if (this.store.action() === 'room') {
      const bedLabels = value.bedLabels ? value.bedLabels.split(',').map((item) => item.trim()).filter(Boolean) : [];
      if (Object.keys(validateRoom(value.name, value.capacity, bedLabels)).length) return;
      await this.store.addRoom(value.floorId, {
        name: value.name,
        type: value.type,
        capacity: value.capacity,
        amenities: value.amenities ? value.amenities.split(',').map((item) => item.trim()).filter(Boolean) : [],
        bedLabels,
      });
    } else {
      if (Object.keys(validateBed(value.label)).length) return;
      await this.store.addBed(value.roomId, value.label);
    }
    this.close();
  }
}
