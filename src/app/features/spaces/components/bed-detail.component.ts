import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { OverlayRef } from '@angular/cdk/overlay';

import { AuthService } from '@core/auth';
import { UI_DRAWER_REF, UiButtonComponent, UiKeyValueComponent, UiKeyValue } from '@shared/ui';
import { SpacesStore } from '../store/spaces.store';
import { TenantsStore } from '@features/tenants';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-bed-detail',
  imports: [UiButtonComponent, UiKeyValueComponent],
  templateUrl: './bed-detail.component.html',
  styleUrl: './bed-detail.component.css',
})
export class BedDetailComponent {
  readonly auth = inject(AuthService);
  readonly store = inject(SpacesStore);
  readonly tenants = inject(TenantsStore);
  readonly bed = this.store.selectedBed;
  readonly tenantId = '';
  private readonly ref = inject<OverlayRef>(UI_DRAWER_REF);
  readonly isManager = this.auth.user()?.role === 'manager';

  close(): void { this.ref.dispose(); }
  async toggleMaintenance(): Promise<void> {
    const bed = this.bed();
    if (!bed) return;
    await this.store.toggleMaintenance(bed.id, bed.status !== 'maintenance');
  }
  details(): UiKeyValue[] {
    const bed = this.bed();
    if (!bed) return [];
    return [
      { label: 'Status', value: bed.status.replace('_', ' ') },
      ...(!this.isManager && bed.packageName ? [{ label: 'Package', value: bed.packageName }] : []),
      ...(bed.tenantName ? [{ label: 'Tenant', value: bed.tenantName }] : []),
    ];
  }
}
