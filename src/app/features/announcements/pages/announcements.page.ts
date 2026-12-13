import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';

import { PropertyContextService } from '@core/context';
import { FeatureAccessService } from '@core/features';
import { PermissionService } from '@core/permissions';
import {
  UiBadgeComponent,
  UiButtonComponent,
  UiCardComponent,
  UiDrawerService,
  UiEmptyStateComponent,
  UiErrorStateComponent,
  UiFilterBarComponent,
  UiPaginationComponent,
  UiSkeletonComponent,
} from '@shared/ui';
import { AnnouncementDrawerComponent } from '../components/announcement-drawer.component';
import { AnnouncementListItem } from '../models/announcements.model';
import { AnnouncementsStore } from '../store/announcements.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-announcements-page',
  imports: [
    UiBadgeComponent,
    UiButtonComponent,
    UiCardComponent,
    UiEmptyStateComponent,
    UiErrorStateComponent,
    UiFilterBarComponent,
    UiPaginationComponent,
    UiSkeletonComponent,
  ],
  templateUrl: './announcements.page.html',
  styleUrl: './announcements.page.css',
})
export class AnnouncementsPageComponent {
  readonly store = inject(AnnouncementsStore);
  private readonly context = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);
  private readonly permissions = inject(PermissionService);
  private readonly drawers = inject(UiDrawerService);

  readonly announcementsEnabled = computed(() => this.features.isEnabledInContext('announcements'));
  readonly canManage = computed(() => this.permissions.can('announcement.manage'));

  constructor() {
    effect(() => {
      const propertyId = this.context.activeContext();
      if (!this.features.isEnabledInContext('announcements')) return;
      untracked(() => {
        void this.store.load({ propertyId, page: 1 });
      });
    });
  }

  reload(): void {
    if (!this.announcementsEnabled()) return;
    void this.store.load({ propertyId: this.context.activeContext() });
  }

  search(q: string): void {
    void this.store.load({ q, page: 1 });
  }

  setFilter(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    const filters: Record<string, string> = value === 'pinned' ? { pinned: 'true' } : {};
    void this.store.load({ page: 1, filters });
  }

  clearFilters(): void {
    void this.store.load({ page: 1, q: undefined, filters: {} });
  }

  setPage(page: number): void {
    void this.store.load({ page });
  }

  openCreate(): void {
    this.store.startCreate();
    this.drawers.open(AnnouncementDrawerComponent);
  }

  openEdit(item: AnnouncementListItem): void {
    this.store.startEdit(item);
    this.drawers.open(AnnouncementDrawerComponent);
  }
}
