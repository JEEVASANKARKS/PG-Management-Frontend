import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '@core/auth';
import { COMPLAINT_CATEGORY_VALUES, COMPLAINT_PRIORITY_VALUES, COMPLAINT_STATUS_LABELS, COMPLAINT_STATUS_VALUES } from '@core/models';
import { TplListPageComponent } from '@shared/templates';
import { UiButtonComponent, UiDataTableColumn, UiDataTableComponent, UiFilterBarComponent, UiPaginationComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent, UiOption } from '@shared/ui';
import { ComplaintsStore } from '../store/complaints.store';
import { ComplaintListItem } from '../models/complaint-list-item';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-complaints-page',
  imports: [ReactiveFormsModule, TplListPageComponent, UiButtonComponent, UiDataTableComponent, UiFilterBarComponent, UiPaginationComponent, UiFormFieldComponent, UiInputComponent, UiSelectComponent],
  templateUrl: './complaints.page.html',
  styleUrl: './complaints.page.css',
})
export class ComplaintsPageComponent {
  readonly store = inject(ComplaintsStore);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly isTenant = this.auth.user()?.role === 'tenant';
  readonly categories = COMPLAINT_CATEGORY_VALUES;
  readonly priorities = COMPLAINT_PRIORITY_VALUES;
  readonly statuses = COMPLAINT_STATUS_VALUES;
  readonly statusLabels = COMPLAINT_STATUS_LABELS;
  readonly categoryOptions: UiOption[] = COMPLAINT_CATEGORY_VALUES.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1).replace('_', ' ') }));
  readonly priorityOptions: UiOption[] = COMPLAINT_PRIORITY_VALUES.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));
  readonly form = new FormGroup({
    title: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    category: new FormControl<'plumbing' | 'electrical' | 'wifi' | 'food' | 'carpentry' | 'housekeeping' | 'other'>('plumbing', { nonNullable: true }),
    priority: new FormControl<'low' | 'medium' | 'high' | 'urgent'>('medium', { nonNullable: true }),
    attachmentName: new FormControl('', { nonNullable: true }),
  });
  readonly columns: UiDataTableColumn<ComplaintListItem>[] = [
    { key: 'title', label: 'Complaint', sortable: true },
    { key: 'tenantName', label: 'Tenant' },
    { key: 'propertyName', label: 'Property' },
    { key: 'status', label: 'Status' },
    { key: 'priority', label: 'Priority' },
  ];

  constructor() { void this.store.load({ pageSize: 10 }); }
  search(value: string): void { this.store.setSearch(value); }
  setFilter(key: string, event: Event): void { this.store.setFilter(key, (event.target as HTMLSelectElement).value); }
  setPage(page: number): void { this.store.setPage(page); }
  clearFilters(): void { this.store.clearFilters(); }
  openDetail(item: ComplaintListItem): void {
    void this.router.navigate(['/', this.auth.user()?.role ?? 'tenant', 'complaints', item.id]);
  }
  async create(): Promise<void> {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    await this.store.create(this.form.getRawValue());
    this.form.reset({ title: '', description: '', category: 'plumbing', priority: 'medium', attachmentName: '' });
  }
}
