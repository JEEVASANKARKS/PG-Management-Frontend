import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FeatureAccessService } from '@core/features';
import { BILL_STATUS_LABELS, COMPLAINT_STATUS_LABELS, KYC_STATUS_LABELS } from '@core/models';
import { formatInr } from '@core/utils';
import {
  UiBadgeComponent,
  UiButtonComponent,
  UiCardComponent,
  UiEmptyStateComponent,
  UiErrorStateComponent,
  UiIconComponent,
  UiKeyValue,
  UiKeyValueComponent,
  UiSkeletonComponent,
  UiStatusChipComponent,
} from '@shared/ui';
import { TenantHomeStore } from '../store/tenant-home.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tenant-home-page',
  imports: [
    RouterLink,
    UiBadgeComponent,
    UiButtonComponent,
    UiCardComponent,
    UiEmptyStateComponent,
    UiErrorStateComponent,
    UiIconComponent,
    UiKeyValueComponent,
    UiSkeletonComponent,
    UiStatusChipComponent,
  ],
  templateUrl: './tenant-home.page.html',
  styleUrl: './tenant-home.page.css',
})
export class TenantHomePageComponent {
  readonly store = inject(TenantHomeStore);
  private readonly features = inject(FeatureAccessService);

  readonly messEnabled = computed(
    () => this.features.isEnabledInContext('mess') && (this.store.home()?.features.mess ?? false),
  );
  readonly announcementsEnabled = computed(
    () => this.features.isEnabledInContext('announcements') && (this.store.home()?.features.announcements ?? false),
  );
  readonly visitorsEnabled = computed(
    () => this.features.isEnabledInContext('visitors') && (this.store.home()?.features.visitors ?? false),
  );

  readonly stayItems = computed<UiKeyValue[]>(() => {
    const stay = this.store.stay();
    if (!stay) return [];
    return [
      { label: 'Floor', value: stay.floorLabel },
      { label: 'Room', value: stay.roomName },
      { label: 'Bed', value: stay.bedLabel },
      { label: 'Package', value: stay.packageName },
      { label: 'Monthly rent', value: stay.formattedRent },
      { label: 'Move-in date', value: stay.startDate.slice(0, 10) },
    ];
  });

  readonly menuItems = computed<UiKeyValue[]>(() => {
    const menu = this.store.todayMenu();
    if (!menu) return [];
    const suffix = (timing?: string) => (timing ? ` (${timing})` : '');
    return [
      { label: `Breakfast${suffix(menu.timings?.breakfast)}`, value: menu.meals.breakfast },
      { label: `Lunch${suffix(menu.timings?.lunch)}`, value: menu.meals.lunch },
      { label: `Snacks${suffix(menu.timings?.snacks)}`, value: menu.meals.snacks },
      { label: `Dinner${suffix(menu.timings?.dinner)}`, value: menu.meals.dinner },
    ];
  });

  readonly billStatusLabels = BILL_STATUS_LABELS;
  readonly complaintStatusLabels = COMPLAINT_STATUS_LABELS;
  readonly kycStatusLabels = KYC_STATUS_LABELS;

  constructor() {
    void this.store.load();
  }

  reload(): void {
    void this.store.load();
  }

  money(amount: number): string {
    return formatInr(amount);
  }
}
