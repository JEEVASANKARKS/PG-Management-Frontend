import { ChangeDetectionStrategy, Component, computed, effect, inject, untracked } from '@angular/core';

import { PropertyContextService } from '@core/context';
import { FeatureAccessService } from '@core/features';
import {
  UiButtonComponent,
  UiCardComponent,
  UiEmptyStateComponent,
  UiErrorStateComponent,
  UiFilterBarComponent,
  UiPaginationComponent,
  UiSkeletonComponent,
  UiTimelineComponent,
} from '@shared/ui';
import { AuditStore } from '../store/audit.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-audit-page',
  imports: [
    UiButtonComponent,
    UiCardComponent,
    UiEmptyStateComponent,
    UiErrorStateComponent,
    UiFilterBarComponent,
    UiPaginationComponent,
    UiSkeletonComponent,
    UiTimelineComponent,
  ],
  templateUrl: './audit.page.html',
  styleUrl: './audit.page.css',
})
export class AuditPageComponent {
  readonly store = inject(AuditStore);
  private readonly context = inject(PropertyContextService);
  private readonly features = inject(FeatureAccessService);

  readonly auditEnabled = computed(() => this.features.isEnabledInContext('audit'));

  constructor() {
    effect(() => {
      const propertyId = this.context.activeContext();
      if (!this.features.isEnabledInContext('audit')) return;
      untracked(() => {
        void this.store.load({ propertyId, page: 1 });
      });
    });
  }

  reload(): void {
    if (!this.auditEnabled()) return;
    void this.store.load({ propertyId: this.context.activeContext() });
  }

  search(q: string): void {
    void this.store.load({ q, page: 1 });
  }

  setActor(event: Event): void {
    const actorId = (event.target as HTMLSelectElement).value;
    const filters = { ...this.store.query().filters };
    if (actorId) filters['actorId'] = actorId;
    else delete filters['actorId'];
    void this.store.load({ page: 1, filters });
  }

  setEntity(event: Event): void {
    const entityKind = (event.target as HTMLSelectElement).value;
    const filters = { ...this.store.query().filters };
    if (entityKind) filters['entityKind'] = entityKind;
    else delete filters['entityKind'];
    void this.store.load({ page: 1, filters });
  }

  clearFilters(): void {
    void this.store.load({ page: 1, q: undefined, filters: {} });
  }

  setPage(page: number): void {
    void this.store.load({ page });
  }
}
