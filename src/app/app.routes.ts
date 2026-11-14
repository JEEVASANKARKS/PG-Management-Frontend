import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './features/admin/components/admin-dashboard/admin-dashboard.component';
import { AdminLayoutComponent } from './features/admin/components/admin-layout/admin-layout.component';
import { PropertyManagementComponent } from './features/admin/components/property-management/property-management.component';
import { SpaceManagementComponent } from './features/admin/components/space-management/space-management.component';
import { TenantManagementComponent } from './features/admin/components/tenant-management/tenant-management.component';
import { FinanceManagementComponent } from './features/admin/components/finance-management/finance-management.component';
import { MaintenanceManagementComponent } from './features/admin/components/maintenance-management/maintenance-management.component';
import { MessManagementComponent } from './features/admin/components/mess-management/mess-management.component';
import { VisitorManagementComponent } from './features/admin/components/visitor-management/visitor-management.component';
import { InventoryManagementComponent } from './features/admin/components/inventory-management/inventory-management.component';
import { StaffManagementComponent } from './features/admin/components/staff-management/staff-management.component';

export const routes: Routes = [
  {
    path: 'admin',
    component: AdminLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', component: AdminDashboardComponent }
      ,{ path: 'properties', component: PropertyManagementComponent }
      ,{ path: 'spaces', component: SpaceManagementComponent }
      ,{ path: 'tenants', component: TenantManagementComponent }
      ,{ path: 'finance', component: FinanceManagementComponent }
      ,{ path: 'maintenance', component: MaintenanceManagementComponent }
      ,{ path: 'mess', component: MessManagementComponent }
      ,{ path: 'visitors', component: VisitorManagementComponent }
      ,{ path: 'inventory', component: InventoryManagementComponent }
      ,{ path: 'staff', component: StaffManagementComponent }
    ]
  },
  { path: '', pathMatch: 'full', redirectTo: 'admin' },
  { path: '**', redirectTo: 'admin' }
];
