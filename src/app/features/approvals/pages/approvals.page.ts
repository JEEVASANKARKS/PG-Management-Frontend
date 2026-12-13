import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

import { ApiResponse } from '@core/http';
import { ChangeRequest, Package } from '@core/models';
import { TplListPageComponent } from '@shared/templates';
import { UiButtonComponent, UiDataTableColumn, UiDataTableComponent, UiDialogService, UiDrawerService, UiPaginationComponent } from '@shared/ui';
import { ApprovalsStore } from '../store/approvals.store';
import { ApprovalDialogComponent } from '../components/approval-dialog.component';
import { ApprovalDetailComponent } from '../components/approval-detail.component';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-approvals-page',
  imports: [TplListPageComponent, UiButtonComponent, UiDataTableComponent, UiPaginationComponent],
  templateUrl: './approvals.page.html',
  styleUrl: './approvals.page.css',
})
export class ApprovalsPageComponent {
  readonly store = inject(ApprovalsStore);
  private readonly dialogs = inject(UiDialogService);
  private readonly drawers = inject(UiDrawerService);
  private readonly http = inject(HttpClient);
  readonly tab = signal<'pending' | 'decided'>('pending');
  readonly columns: UiDataTableColumn<ChangeRequest>[] = [
    { key: 'type', label: 'Request', sortable: true },
    { key: 'propertyId', label: 'Property', sortable: true },
    { key: 'requestedBy', label: 'Requester' },
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Created', sortable: true },
  ];

  constructor() { void this.loadTab(); }

  async loadTab(): Promise<void> {
    this.store.setFilter('status', this.tab() === 'pending' ? 'pending' : 'decided');
    await this.store.load(false);
  }

  setTab(tab: 'pending' | 'decided'): void {
    this.tab.set(tab);
    void this.loadTab();
  }

  openDetail(request: ChangeRequest): void {
    this.store.select(request);
    this.drawers.open(ApprovalDetailComponent);
  }

  async approve(request: ChangeRequest): Promise<void> {
    let packages: Package[] = [];
    if (request.type === 'add_room' || request.type === 'add_bed') {
      const response = await firstValueFrom(this.http.get<ApiResponse<Package[]>>('/api/v1/packages', { params: { latency: '0', propertyId: request.propertyId, pageSize: '50' } }));
      packages = response.data;
    }
    const ref = this.dialogs.open(ApprovalDialogComponent, {
      data: { mode: 'approve', title: 'Approve change request?', message: 'The requested space will become active.', packages, defaultPackageId: packages[0]?.id },
    });
    ref.closed.subscribe((result: unknown) => {
      if (!result) return;
      const value = result as { packageId?: string };
      void this.store.approve(request.id, value.packageId);
    });
  }

  reject(request: ChangeRequest): void {
    const ref = this.dialogs.open(ApprovalDialogComponent, {
      data: { mode: 'reject', title: 'Reject change request?', message: 'Provide a reason for the requester.' },
    });
    ref.closed.subscribe((result: unknown) => {
      if (!result) return;
      const value = result as { reason: string };
      void this.store.reject(request.id, value.reason);
    });
  }

  setFilter(key: string, event: Event): void {
    this.store.setFilter(key, (event.target as HTMLSelectElement).value);
    void this.store.load(false);
  }
}
