import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, ParamMap, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { map } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

import { AuthService } from '@core/auth';
import { FEATURE_LABELS, FeatureKey, FEATURE_KEYS } from '@core/models';
import { FeatureAccessService } from '@core/features';
import { UiAvatarComponent, UiButtonComponent, UiCardComponent, UiKeyValueComponent, UiSwitchComponent, UiConfirmDialogComponent, UiDialogService, UiKeyValue } from '@shared/ui';
import { TplDetailPageComponent } from '@shared/templates';
import { PropertyPackagesComponent } from '@features/packages';
import { OccupancyPageComponent } from '@features/spaces';
import { PropertiesStore } from '../store/properties.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-property-detail-page',
  imports: [FormsModule, RouterLink, RouterLinkActive, TplDetailPageComponent, UiAvatarComponent, UiButtonComponent, UiCardComponent, UiKeyValueComponent, UiSwitchComponent, PropertyPackagesComponent, OccupancyPageComponent],
  templateUrl: './property-detail.page.html',
  styleUrl: './property-detail.page.css',
})
export class PropertyDetailPageComponent {
  readonly store = inject(PropertiesStore);
  readonly auth = inject(AuthService);
  readonly featureAccess = inject(FeatureAccessService);
  private readonly route = inject(ActivatedRoute);
  private readonly dialogs = inject(UiDialogService);
  readonly propertyId = toSignal(this.route.paramMap.pipe(map((params: ParamMap) => params.get('propertyId') ?? '')), { initialValue: '' });
  readonly tab = computed(() => this.route.snapshot.firstChild?.url[0]?.path ?? 'overview');
  readonly isAdmin = computed(() => this.auth.user()?.role === 'admin');
  readonly featureKeys: FeatureKey[] = [...FEATURE_KEYS];
  readonly featureLabels = FEATURE_LABELS;
  readonly tabs = computed(() => [
    { label: 'Overview', path: 'overview' },
    { label: 'Spaces', path: 'spaces' },
    { label: 'Packages', path: 'packages' },
    ...(this.isAdmin() ? [{ label: 'Features', path: 'features' }, { label: 'Team', path: 'team' }] : []),
  ]);
  readonly keyValues = computed<UiKeyValue[]>(() => {
    const property = this.store.detail();
    return property ? [
      { label: 'Address', value: `${property.address.line1}, ${property.address.city}` },
      { label: 'Type', value: property.type === 'co_ed' ? 'Co-ed' : property.type === 'men' ? 'Men' : 'Women' },
      { label: 'Occupancy', value: `${property.occupancyPercent}%` },
      { label: 'Status', value: property.status },
    ] : [];
  });

  constructor() {
    effect(() => {
      const id = this.propertyId();
      if (id) void this.store.loadDetail(id);
    });
  }

  featureEnabled(feature: FeatureKey): boolean {
    return this.store.detail()?.features[feature] ?? false;
  }

  workspaceEnabled(feature: FeatureKey): boolean {
    return this.featureAccess.isWorkspaceEnabled(feature);
  }

  async toggleFeature(feature: FeatureKey, enabled: boolean): Promise<void> {
    if (!enabled) {
      const result = await this.confirmDisable(feature);
      if (!result) return;
    }
    await this.store.setFeature(feature, enabled);
  }

  private confirmDisable(feature: FeatureKey): Promise<boolean> {
    return new Promise((resolve) => {
      const ref = this.dialogs.open(UiConfirmDialogComponent, {
        data: {
          title: `Disable ${this.featureLabels[feature]}?`,
          message: `This turns off ${this.featureLabels[feature]} for this property. Existing data will remain available.`,
          confirmLabel: 'Disable',
        },
        role: 'alertdialog',
      });
      ref.closed.subscribe((confirmed) => resolve(confirmed === true));
    });
  }

  assignManager(managerId: string): void { void this.store.assignManager(managerId); }
  unassignManager(managerId: string): void { void this.store.unassignManager(managerId); }
  isAssigned(managerId: string): boolean { return this.store.detail()?.managerIds.includes(managerId) ?? false; }
}
