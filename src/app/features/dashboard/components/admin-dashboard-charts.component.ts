import { ChangeDetectionStrategy, Component, input } from '@angular/core';

import {
  ComplaintCategoryPoint,
  DuesAgingBucket,
  MonthlyCollectionPoint,
  PropertyOccupancyPoint,
} from '@core/models';
import { formatInr } from '@core/utils';
import {
  ChartBarItem,
  ChartPoint,
  ChartSeries,
  UiBarChartComponent,
  UiCardComponent,
  UiDonutComponent,
  UiEmptyStateComponent,
  UiLineChartComponent,
} from '@shared/ui';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-admin-dashboard-charts',
  imports: [
    UiBarChartComponent,
    UiCardComponent,
    UiDonutComponent,
    UiEmptyStateComponent,
    UiLineChartComponent,
  ],
  templateUrl: './admin-dashboard-charts.component.html',
  styleUrl: './admin-dashboard-charts.component.css',
})
export class AdminDashboardChartsComponent {
  readonly occupancyByProperty = input<PropertyOccupancyPoint[]>([]);
  readonly occupancyChartItems = input<ChartBarItem[]>([]);
  readonly collections6Months = input<MonthlyCollectionPoint[]>([]);
  readonly collectionsChartSeries = input<ChartSeries[]>([]);
  readonly duesAging = input<DuesAgingBucket[]>([]);
  readonly duesAgingChartItems = input<ChartBarItem[]>([]);
  readonly complaintsByCategory = input<ComplaintCategoryPoint[]>([]);
  readonly complaintsChartItems = input<ChartPoint[]>([]);

  hasDues(): boolean {
    return this.duesAging().some((bucket) => bucket.count > 0);
  }

  money(amount: number): string {
    return formatInr(amount);
  }
}
