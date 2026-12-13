import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';

import { PropertyContextService } from '@core/context';
import { FeatureAccessService } from '@core/features';
import { MenuDay } from '@core/models';
import { PermissionService } from '@core/permissions';
import {
  UiBadgeComponent,
  UiButtonComponent,
  UiCardComponent,
  UiDrawerService,
  UiEmptyStateComponent,
  UiErrorStateComponent,
  UiSkeletonComponent,
} from '@shared/ui';
import { MessDayDrawerComponent } from '../components/mess-day-drawer.component';
import { MessTimingsDrawerComponent } from '../components/mess-timings-drawer.component';
import { MessStore } from '../store/mess.store';

const WEEKDAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-mess-page',
  imports: [
    UiBadgeComponent,
    UiButtonComponent,
    UiCardComponent,
    UiEmptyStateComponent,
    UiErrorStateComponent,
    UiSkeletonComponent,
  ],
  templateUrl: './mess.page.html',
  styleUrl: './mess.page.css',
})
export class MessPageComponent {
  readonly store = inject(MessStore);
  private readonly propertyContext = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly permissions = inject(PermissionService);
  private readonly drawers = inject(UiDrawerService);

  readonly messEnabled = computed(() => this.features.isEnabledInContext('mess'));
  readonly canManage = computed(() => this.permissions.can('mess.manage'));
  readonly todayWeekday = new Date().getDay();

  constructor() {
    effect(() => {
      const propertyId = this.propertyContext.activeContext();
      if (this.features.isEnabledInContext('mess')) {
        void this.store.load(propertyId);
      }
    });
  }

  reload(): void {
    if (this.messEnabled()) {
      void this.store.load(this.propertyContext.activeContext());
    }
  }

  selectProperty(propertyId: string): void {
    this.store.selectProperty(propertyId);
  }

  weekdayLabel(weekday: number): string {
    return WEEKDAY_LABELS[weekday] ?? 'Day';
  }

  editDay(day: MenuDay): void {
    const schedule = this.store.selectedSchedule();
    if (!schedule || !this.canManage()) return;
    this.store.startEditDay(schedule.propertyId, schedule.propertyName, day);
    this.drawers.open(MessDayDrawerComponent);
  }

  editTimings(): void {
    const schedule = this.store.selectedSchedule();
    if (!schedule || !this.canManage()) return;
    this.store.startEditTimings(schedule.propertyId, schedule.propertyName, schedule.timings);
    this.drawers.open(MessTimingsDrawerComponent);
  }
}
