import { Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PgMockStateService } from '../../../../core/pg-mock-state.service';
import { PortalNavigationItem, PortalShellComponent } from '../../../../shared/components/portal-shell/portal-shell.component';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, PortalShellComponent],
  templateUrl: './admin-layout.component.html'
})
export class AdminLayoutComponent {
  private readonly state = inject(PgMockStateService);
  readonly navigation = computed<PortalNavigationItem[]>(() => {
    const items: PortalNavigationItem[] = [
      { label: 'Overview', route: '/admin' },
      { label: 'Properties', route: '/admin/properties' },
      { label: 'Rooms & beds', route: '/admin/spaces' },
      { label: 'Tenants & eKYC', route: '/admin/tenants' },
      { label: 'Financials', route: '/admin/finance' },
      { label: 'Maintenance', route: '/admin/maintenance' },
      { label: 'Workspace settings', route: '/admin/settings' }
    ];
    const features = this.state.features();
    if (features.enableMess) items.push({ label: 'Mess & menu', route: '/admin/mess' });
    if (features.enableGatePass) items.push({ label: 'Visitors & gate pass', route: '/admin/visitors' });
    if (features.enableAssets) items.push({ label: 'Inventory & assets', route: '/admin/inventory' });
    if (features.enableManagers) items.push({ label: 'Staff & access', route: '/admin/staff' });
    return items;
  });
}
