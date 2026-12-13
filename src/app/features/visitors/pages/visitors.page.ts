import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';

import { PropertyContextService } from '@core/context';
import { FeatureAccessService } from '@core/features';
import {
  GATE_PASS_STATUS_LABELS,
  GATE_PASS_STATUS_VALUES,
  VISITOR_STATUS_LABELS,
  VISITOR_STATUS_VALUES,
} from '@core/models';
import { PermissionService } from '@core/permissions';
import { TplListPageComponent } from '@shared/templates';
import {
  ToastService,
  UiButtonComponent,
  UiDataTableColumn,
  UiDataTableComponent,
  UiDrawerService,
  UiEmptyStateComponent,
  UiFilterBarComponent,
  UiPaginationComponent,
} from '@shared/ui';
import { GatePassDrawerComponent } from '../components/gate-pass-drawer.component';
import { VisitorCreateDrawerComponent } from '../components/visitor-create-drawer.component';
import { GatePassListItem, VisitorListItem } from '../models/visitors.model';
import { VisitorsStore } from '../store/visitors.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-visitors-page',
  imports: [
    TplListPageComponent,
    UiButtonComponent,
    UiDataTableComponent,
    UiEmptyStateComponent,
    UiFilterBarComponent,
    UiPaginationComponent,
  ],
  templateUrl: './visitors.page.html',
  styleUrl: './visitors.page.css',
})
export class VisitorsPageComponent {
  readonly store = inject(VisitorsStore);
  private readonly context = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly permissions = inject(PermissionService);
  private readonly drawers = inject(UiDrawerService);
  private readonly toasts = inject(ToastService);

  readonly visitorsEnabled = computed(() => this.features.isEnabledInContext('visitors'));
  readonly isTeam = computed(() => this.permissions.can('visitor.manage'));
  readonly canRequestGatePass = computed(() => this.permissions.can('gatepass.request'));
  readonly activeTab = signal<'visitors' | 'gate_passes'>('visitors');

  readonly visitorStatuses = VISITOR_STATUS_VALUES;
  readonly visitorStatusLabels = VISITOR_STATUS_LABELS;
  readonly gatePassStatuses = GATE_PASS_STATUS_VALUES;
  readonly gatePassStatusLabels = GATE_PASS_STATUS_LABELS;

  readonly visitorColumns: UiDataTableColumn<VisitorListItem>[] = [
    { key: 'name', label: 'Visitor', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'tenantName', label: 'Visiting', sortable: true },
    { key: 'propertyName', label: 'Property', sortable: true },
    { key: 'purpose', label: 'Purpose' },
    { key: 'status', label: 'Status', sortable: true },
  ];

  readonly gatePassColumns: UiDataTableColumn<GatePassListItem>[] = [
    { key: 'tenantName', label: 'Resident', sortable: true },
    { key: 'typeLabel', label: 'Type', sortable: true },
    { key: 'propertyName', label: 'Property' },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', sortable: true },
  ];

  readonly isEmpty = computed(() =>
    !this.store.loading()
    && !this.store.error()
    && (this.isTeam() && this.activeTab() === 'visitors'
      ? this.store.visitors().length === 0
      : this.store.gatePasses().length === 0),
  );

  constructor() {
    if (!this.isTeam()) {
      this.activeTab.set('gate_passes');
    }
    effect(() => {
      const propertyId = this.context.activeContext();
      if (!this.features.isEnabledInContext('visitors')) return;
      const isTeam = this.isTeam();
      const tab = this.activeTab();
      untracked(() => {
        if (isTeam && tab === 'visitors') {
          void this.store.loadVisitors({ propertyId, page: 1 });
        } else {
          void this.store.loadGatePasses({ propertyId, page: 1 });
        }
      });
    });
  }

  switchTab(tab: 'visitors' | 'gate_passes'): void {
    this.activeTab.set(tab);
  }

  reload(): void {
    if (!this.visitorsEnabled()) return;
    const propertyId = this.context.activeContext();
    if (this.isTeam() && this.activeTab() === 'visitors') {
      void this.store.loadVisitors({ propertyId });
    } else {
      void this.store.loadGatePasses({ propertyId });
    }
  }

  search(q: string): void {
    if (this.isTeam() && this.activeTab() === 'visitors') {
      void this.store.loadVisitors({ q, page: 1 });
    } else {
      void this.store.loadGatePasses({ q, page: 1 });
    }
  }

  setStatusFilter(event: Event): void {
    const status = (event.target as HTMLSelectElement).value;
    const filters: Record<string, string> = status ? { status } : {};
    if (this.isTeam() && this.activeTab() === 'visitors') {
      void this.store.loadVisitors({ page: 1, filters });
    } else {
      void this.store.loadGatePasses({ page: 1, filters });
    }
  }

  clearFilters(): void {
    if (this.isTeam() && this.activeTab() === 'visitors') {
      void this.store.loadVisitors({ page: 1, q: undefined, filters: {} });
    } else {
      void this.store.loadGatePasses({ page: 1, q: undefined, filters: {} });
    }
  }

  setPage(page: number): void {
    if (this.isTeam() && this.activeTab() === 'visitors') {
      void this.store.loadVisitors({ page });
    } else {
      void this.store.loadGatePasses({ page });
    }
  }

  openLogVisitor(): void {
    this.drawers.open(VisitorCreateDrawerComponent);
  }

  openRequestGatePass(): void {
    this.drawers.open(GatePassDrawerComponent);
  }

  async advanceVisitor(row: VisitorListItem): Promise<void> {
    if (row.status === 'expected') {
      await this.store.setVisitorStatus(row.id, 'checked_in');
      this.toasts.show(`${row.name} checked in.`, 'success');
    } else if (row.status === 'checked_in') {
      await this.store.setVisitorStatus(row.id, 'checked_out');
      this.toasts.show(`${row.name} checked out.`, 'success');
    } else {
      this.toasts.show('Visitor already completed or denied.', 'info');
    }
  }

  async denyVisitor(row: VisitorListItem): Promise<void> {
    if (row.status !== 'expected') {
      this.toasts.show('Only expected visitors can be denied.', 'info');
      return;
    }
    await this.store.setVisitorStatus(row.id, 'denied');
    this.toasts.show(`${row.name} marked as denied.`, 'warning');
  }

  async approveGatePass(row: GatePassListItem): Promise<void> {
    if (row.status !== 'pending') {
      this.toasts.show('Only pending gate passes can be decided.', 'info');
      return;
    }
    await this.store.decideGatePass(row.id, 'approved');
    this.toasts.show('Gate pass approved.', 'success');
  }

  async rejectOrCancelGatePass(row: GatePassListItem): Promise<void> {
    if (row.status !== 'pending') {
      this.toasts.show('Only pending gate passes can be updated.', 'info');
      return;
    }
    if (this.isTeam()) {
      await this.store.decideGatePass(row.id, 'rejected');
      this.toasts.show('Gate pass rejected.', 'warning');
    } else {
      await this.store.cancelGatePass(row.id);
      this.toasts.show('Gate pass cancelled.', 'info');
    }
  }
}
