import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';

import { PropertyContextService } from '@core/context';
import { FeatureAccessService } from '@core/features';
import { COMPLAINT_CATEGORY_VALUES } from '@core/models';
import {
  ToastService,
  UiButtonComponent,
  UiCardComponent,
  UiDataTableColumn,
  UiDataTableComponent,
  UiEmptyStateComponent,
  UiErrorStateComponent,
  UiSkeletonComponent,
} from '@shared/ui';
import {
  CollectionsReportRow,
  ComplaintResolutionReportRow,
  DuesAgingReportRow,
  OccupancyReportRow,
  ReportTab,
} from '../models/reports.model';
import { ReportsStore } from '../store/reports.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-reports-page',
  imports: [
    UiButtonComponent,
    UiCardComponent,
    UiDataTableComponent,
    UiEmptyStateComponent,
    UiErrorStateComponent,
    UiSkeletonComponent,
  ],
  templateUrl: './reports.page.html',
  styleUrl: './reports.page.css',
})
export class ReportsPageComponent {
  readonly store = inject(ReportsStore);
  private readonly context = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly toasts = inject(ToastService);
  private readonly document = inject(DOCUMENT);

  readonly reportsEnabled = computed(() => this.features.isEnabledInContext('reports'));
  readonly categories = COMPLAINT_CATEGORY_VALUES;

  readonly occupancyColumns: UiDataTableColumn<OccupancyReportRow>[] = [
    { key: 'propertyName', label: 'Property', sortable: true },
    { key: 'totalBeds', label: 'Total beds', align: 'right', sortable: true },
    { key: 'occupiedBeds', label: 'Occupied', align: 'right', sortable: true },
    { key: 'vacantBeds', label: 'Vacant', align: 'right', sortable: true },
    { key: 'maintenanceBeds', label: 'Maintenance', align: 'right' },
    { key: 'occupancyPercent', label: 'Occupancy %', align: 'right', sortable: true },
  ];

  readonly collectionsColumns: UiDataTableColumn<CollectionsReportRow>[] = [
    { key: 'period', label: 'Period', sortable: true },
    { key: 'label', label: 'Month' },
    { key: 'formattedBilled', label: 'Billed', align: 'right' },
    { key: 'formattedCollected', label: 'Collected', align: 'right' },
    { key: 'formattedOutstanding', label: 'Outstanding', align: 'right' },
    { key: 'collectionRatePercent', label: 'Rate %', align: 'right', sortable: true },
  ];

  readonly agingColumns: UiDataTableColumn<DuesAgingReportRow>[] = [
    { key: 'label', label: 'Aging bucket' },
    { key: 'count', label: 'Invoices', align: 'right', sortable: true },
    { key: 'formattedAmount', label: 'Amount', align: 'right' },
    { key: 'sharePercent', label: 'Share %', align: 'right', sortable: true },
  ];

  readonly complaintColumns: UiDataTableColumn<ComplaintResolutionReportRow>[] = [
    { key: 'label', label: 'Category', sortable: true },
    { key: 'totalCount', label: 'Total', align: 'right', sortable: true },
    { key: 'resolvedCount', label: 'Resolved', align: 'right', sortable: true },
    { key: 'openCount', label: 'Open', align: 'right', sortable: true },
    { key: 'avgResolutionHours', label: 'Avg resolution (hrs)', align: 'right', sortable: true },
  ];

  constructor() {
    effect(() => {
      const propertyId = this.context.activeContext();
      if (!this.features.isEnabledInContext('reports')) return;
      untracked(() => {
        void this.store.load({ propertyId });
      });
    });
  }

  selectTab(tab: ReportTab): void {
    this.store.setTab(tab);
  }

  reload(): void {
    if (!this.reportsEnabled()) return;
    void this.store.load({ propertyId: this.context.activeContext() });
  }

  setPeriod(event: Event): void {
    const period = (event.target as HTMLInputElement).value;
    const filters = { ...this.store.query().filters };
    if (period) filters['period'] = period;
    else delete filters['period'];
    void this.store.load({ filters });
  }

  setCategory(event: Event): void {
    const category = (event.target as HTMLSelectElement).value;
    const filters = { ...this.store.query().filters };
    if (category) filters['category'] = category;
    else delete filters['category'];
    void this.store.load({ filters });
  }

  clearFilters(): void {
    void this.store.load({ filters: {} });
  }

  async exportCsv(): Promise<void> {
    try {
      const { csv, fileName } = await this.store.exportCsv();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = this.document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
      this.toasts.show(`Exported ${fileName}.`, 'success');
    } catch {
      this.toasts.show('Could not export report CSV.', 'error');
    }
  }
}
