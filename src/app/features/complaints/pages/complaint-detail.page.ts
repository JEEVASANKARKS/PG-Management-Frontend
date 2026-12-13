import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { AuthService } from '@core/auth';
import { TplDetailPageComponent } from '@shared/templates';
import { UiButtonComponent, UiCardComponent, UiConfirmDialogComponent, UiDialogService, UiInputComponent, UiKeyValueComponent, UiKeyValue } from '@shared/ui';
import { ComplaintsStore } from '../store/complaints.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-complaint-detail-page',
  imports: [ReactiveFormsModule, TplDetailPageComponent, UiButtonComponent, UiCardComponent, UiInputComponent, UiKeyValueComponent],
  templateUrl: './complaint-detail.page.html',
  styleUrl: './complaint-detail.page.css',
})
export class ComplaintDetailPageComponent {
  readonly complaintId = input.required<string>();
  readonly store = inject(ComplaintsStore);
  readonly auth = inject(AuthService);
  private readonly dialogs = inject(UiDialogService);
  readonly comment = new FormControl('', { nonNullable: true });
  readonly assigneeName = new FormControl('', { nonNullable: true });
  readonly isStaff = signal(false);

  constructor() {
    this.isStaff.set(['admin', 'manager'].includes(this.auth.user()?.role ?? ''));
    effect(() => {
      const id = this.complaintId();
      if (id) void this.store.loadDetail(id);
    });
  }

  detailValues(): UiKeyValue[] {
    const complaint = this.store.detail();
    return complaint ? [
      { label: 'Status', value: complaint.status },
      { label: 'Priority', value: complaint.priority },
      { label: 'Category', value: complaint.category },
      { label: 'Property', value: complaint.propertyName ?? complaint.propertyId },
      { label: 'Assignee', value: complaint.assignee?.name ?? 'Unassigned' },
    ] : [];
  }

  async addComment(): Promise<void> {
    const complaint = this.store.detail();
    if (!complaint || !this.comment.value.trim()) return;
    await this.store.comment(complaint.id, this.comment.value);
    this.comment.setValue('');
  }

  async assign(): Promise<void> {
    const complaint = this.store.detail();
    if (!complaint || !this.assigneeName.value.trim()) return;
    await this.store.assign(complaint.id, this.assigneeName.value);
  }

  async advance(): Promise<void> {
    const complaint = this.store.detail();
    if (!complaint) return;
    const next = complaint.status === 'open' ? 'in_progress' : complaint.status === 'in_progress' ? 'resolved' : complaint.status === 'resolved' ? 'closed' : null;
    if (next) await this.store.setStatus(complaint.id, next);
  }

  reopen(): void {
    const complaint = this.store.detail();
    if (!complaint) return;
    void this.store.setStatus(complaint.id, 'in_progress');
  }

  confirmClose(): void {
    const complaint = this.store.detail();
    if (!complaint) return;
    const ref = this.dialogs.open(UiConfirmDialogComponent, {
      data: { title: 'Close complaint?', message: 'Confirm that this resolved complaint can be closed.', confirmLabel: 'Close complaint' },
    });
    ref.closed.subscribe((confirmed) => { if (confirmed === true) void this.store.setStatus(complaint.id, 'closed'); });
  }
}
