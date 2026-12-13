import { computed, Injectable, inject } from '@angular/core';

import { FeatureKey } from '@core/models';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';

@Injectable({ providedIn: 'root' })
export class FeatureAccessService {
  private readonly db = inject(MockDb);
  private readonly context = inject(PropertyContextService);
  readonly activeFeatures = computed(() => this.enabledInContext());

  isEnabled(key: FeatureKey, propertyId?: string): boolean {
    const workspace = this.db.get('workspaces')[0];
    if (!workspace?.featureCatalog[key]) return false;
    if (!propertyId) return true;
    return this.db.get('properties').find((property) => property.id === propertyId)?.features[key] ?? false;
  }

  isWorkspaceEnabled(key: FeatureKey): boolean {
    return this.db.get('workspaces')[0]?.featureCatalog[key] ?? false;
  }

  isEnabledInContext(key: FeatureKey): boolean {
    const context = this.context.activeContext();
    if (context !== 'all') return this.isEnabled(key, context);
    return this.context.accessibleProperties().some((property) => this.isEnabled(key, property.id));
  }

  private enabledInContext(): readonly FeatureKey[] {
    const keys: FeatureKey[] = ['mess', 'visitors', 'announcements', 'expenses', 'reports', 'audit'];
    return keys.filter((key) => this.isEnabledInContext(key));
  }
}
