import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

import { AuthService } from '@core/auth';
import { formatInr } from '@core/utils';
import { TplDetailPageComponent } from '@shared/templates';
import { UiButtonComponent, UiCardComponent, UiKeyValueComponent, UiKeyValue, UiTabsComponent, UiTabItem } from '@shared/ui';
import { TenantsStore } from '../store/tenants.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tenant-detail-page',
  imports: [TplDetailPageComponent, UiButtonComponent, UiCardComponent, UiKeyValueComponent, UiTabsComponent],
  templateUrl: './tenant-detail.page.html',
  styleUrl: './tenant-detail.page.css',
})
export class TenantDetailPageComponent {
  readonly store = inject(TenantsStore);
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  readonly tenantId = toSignal(this.route.paramMap.pipe(map((params: ParamMap) => params.get('tenantId') ?? '')), { initialValue: '' });
  readonly selectedTab = signal<string | null>(null);
  readonly tab = computed(() => this.selectedTab() ?? this.route.snapshot.firstChild?.url[0]?.path ?? 'profile');
  readonly isAdmin = computed(() => this.auth.user()?.role === 'admin');
  readonly isManager = computed(() => this.auth.user()?.role === 'manager');
  readonly actionBedId = signal('');
  readonly confirmDues = signal(false);
  readonly moveToMaintenance = signal(false);
  readonly depositStatus = signal<'pending' | 'paid' | 'refunded'>('pending');
  readonly tabs: UiTabItem[] = [
    { label: 'Profile', value: 'profile' },
    { label: 'Stay', value: 'stay' },
    { label: 'KYC', value: 'kyc' },
    { label: 'Billing', value: 'billing' },
    { label: 'Complaints', value: 'complaints' },
  ];
  setTab(next: string): void { this.selectedTab.set(next); }
  readonly reviewNote = new Map<string, string>();
  readonly profileValues = computed<UiKeyValue[]>(() => {
    const tenant = this.store.detail()?.tenant;
    return tenant ? [
      { label: 'Name', value: tenant.fullName },
      { label: 'Phone', value: tenant.phone },
      { label: 'Email', value: tenant.email },
      { label: 'Property', value: tenant.propertyName },
      { label: 'Room / bed', value: [tenant.roomName, tenant.bedLabel].filter(Boolean).join(' / ') || 'Unassigned' },
    ] : [];
  });

  constructor() {
    effect(() => {
      const id = this.tenantId();
      if (id) void this.store.loadDetail(id);
    });
  }

  money(amount: number): string { return formatInr(amount); }
  async verifyDocument(documentId: string): Promise<void> {
    const tenantId = this.store.detail()?.tenant.id;
    if (tenantId) await this.store.reviewDocument(tenantId, documentId, 'verified', '');
  }
  async rejectDocument(documentId: string): Promise<void> {
    const tenantId = this.store.detail()?.tenant.id;
    if (tenantId) await this.store.reviewDocument(tenantId, documentId, 'rejected', this.reviewNote.get(documentId) ?? '');
  }
  setReviewNote(documentId: string, event: Event): void {
    this.reviewNote.set(documentId, (event.target as HTMLInputElement).value);
  }
  assignOrMove(): void {
    const tenantId = this.store.detail()?.tenant.id;
    if (!tenantId || !this.actionBedId()) return;
    const current = this.store.detail()?.allocations.find((allocation) => allocation.status === 'active');
    void (current
      ? this.store.move(tenantId, { bedId: this.actionBedId(), confirmDues: this.confirmDues() })
      : this.store.assign(tenantId, { bedId: this.actionBedId(), depositPaid: this.depositStatus() === 'paid' }));
  }
  checkout(): void {
    const tenantId = this.store.detail()?.tenant.id;
    if (!tenantId) return;
    void this.store.checkout(tenantId, { bedId: this.store.detail()?.tenant.allocation?.bedId ?? '', confirmDues: this.confirmDues(), moveToMaintenance: this.moveToMaintenance() });
  }
  updateDeposit(status: 'pending' | 'paid' | 'refunded'): void {
    const tenantId = this.store.detail()?.tenant.id;
    if (tenantId) void this.store.updateDeposit(tenantId, status);
  }
}
