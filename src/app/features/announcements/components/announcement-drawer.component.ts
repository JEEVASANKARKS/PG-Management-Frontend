import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OverlayRef } from '@angular/cdk/overlay';

import { PropertyContextService } from '@core/context';
import { ApiError } from '@core/errors';
import { FeatureAccessService } from '@core/features';
import {
  ToastService,
  UI_DRAWER_REF,
  UiButtonComponent,
  UiDateInputComponent,
  UiFormFieldComponent,
  UiIconButtonComponent,
  UiInputComponent,
  UiSwitchComponent,
  UiTextareaComponent,
} from '@shared/ui';
import { AnnouncementsStore } from '../store/announcements.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-announcement-drawer',
  imports: [
    ReactiveFormsModule,
    UiButtonComponent,
    UiDateInputComponent,
    UiFormFieldComponent,
    UiIconButtonComponent,
    UiInputComponent,
    UiSwitchComponent,
    UiTextareaComponent,
  ],
  templateUrl: './announcement-drawer.component.html',
  styleUrl: './announcement-drawer.component.css',
})
export class AnnouncementDrawerComponent {
  readonly store = inject(AnnouncementsStore);
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  private readonly context = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly toasts = inject(ToastService);

  readonly errors = signal<Record<string, string>>({});
  readonly selectedPropertyIds = signal<string[]>([]);

  readonly propertyOptions = computed(() =>
    this.context
      .accessibleProperties()
      .filter((property) => this.features.isEnabled('announcements', property.id)),
  );

  readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    body: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    pinned: new FormControl(false, { nonNullable: true }),
    expiresAt: new FormControl('', { nonNullable: true }),
  });

  readonly isEdit = Boolean(this.store.editing());

  constructor() {
    const editing = this.store.editing();
    if (editing) {
      this.form.patchValue({
        title: editing.title,
        body: editing.body,
        pinned: editing.pinned,
        expiresAt: editing.expiresAt ? editing.expiresAt.slice(0, 10) : '',
      });
      this.selectedPropertyIds.set([...editing.propertyIds]);
    } else {
      const active = this.context.activeContext();
      const initial = active !== 'all' && this.features.isEnabled('announcements', active)
        ? [active]
        : this.propertyOptions().slice(0, 1).map((property) => property.id);
      this.selectedPropertyIds.set(initial);
    }
  }

  isPropertySelected(propertyId: string): boolean {
    return this.selectedPropertyIds().includes(propertyId);
  }

  toggleProperty(propertyId: string): void {
    this.selectedPropertyIds.update((current) =>
      current.includes(propertyId)
        ? current.filter((id) => id !== propertyId)
        : [...current, propertyId],
    );
  }

  close(): void {
    this.ref.dispose();
  }

  async save(): Promise<void> {
    this.form.markAllAsTouched();
    const raw = this.form.getRawValue();
    const propertyIds = this.selectedPropertyIds();
    const fieldErrors: Record<string, string> = {};
    if (!raw.title.trim()) fieldErrors['title'] = 'Title is required.';
    if (!raw.body.trim()) fieldErrors['body'] = 'Announcement message is required.';
    if (propertyIds.length === 0) fieldErrors['propertyIds'] = 'Select at least one property.';
    this.errors.set(fieldErrors);
    if (Object.keys(fieldErrors).length > 0 || !this.form.valid) return;

    try {
      await this.store.save({
        title: raw.title.trim(),
        body: raw.body.trim(),
        propertyIds,
        pinned: raw.pinned,
        ...(raw.expiresAt ? { expiresAt: raw.expiresAt } : {}),
      });
      this.toasts.show(this.isEdit ? 'Announcement updated.' : 'Announcement published.', 'success');
      this.close();
    } catch (error) {
      if (error instanceof ApiError && error.fields) {
        this.errors.set(error.fields);
      } else {
        this.toasts.show('Could not save announcement.', 'error');
      }
    }
  }
}
