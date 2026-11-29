import { Routes } from '@angular/router';
import { redirectSignedIn, requireFeature, requireManagerAccess, requireRole } from './core/auth/route.guards';

export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [requireRole('Admin')],
    loadComponent: () => import('./features/admin/components/admin-layout/admin-layout.component').then((module) => module.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./features/admin/components/admin-dashboard/admin-dashboard.component').then((module) => module.AdminDashboardComponent) },
      { path: 'properties', loadComponent: () => import('./features/admin/components/property-management/property-management.component').then((module) => module.PropertyManagementComponent) },
      { path: 'spaces', loadComponent: () => import('./features/admin/components/space-management/space-management.component').then((module) => module.SpaceManagementComponent) },
      { path: 'tenants', loadComponent: () => import('./features/admin/components/tenant-management/tenant-management.component').then((module) => module.TenantManagementComponent) },
      { path: 'finance', loadComponent: () => import('./features/admin/components/finance-management/finance-management.component').then((module) => module.FinanceManagementComponent) },
      { path: 'maintenance', loadComponent: () => import('./features/admin/components/maintenance-management/maintenance-management.component').then((module) => module.MaintenanceManagementComponent) },
      { path: 'settings', loadComponent: () => import('./features/admin/pages/workspace-settings/workspace-settings.component').then((module) => module.WorkspaceSettingsComponent) },
      { path: 'mess', canActivate: [requireFeature('enableMess')], loadComponent: () => import('./features/admin/components/mess-management/mess-management.component').then((module) => module.MessManagementComponent) },
      { path: 'visitors', canActivate: [requireFeature('enableGatePass')], loadComponent: () => import('./features/admin/components/visitor-management/visitor-management.component').then((module) => module.VisitorManagementComponent) },
      { path: 'inventory', canActivate: [requireFeature('enableAssets')], loadComponent: () => import('./features/admin/components/inventory-management/inventory-management.component').then((module) => module.InventoryManagementComponent) },
      { path: 'staff', canActivate: [requireFeature('enableManagers')], loadComponent: () => import('./features/admin/components/staff-management/staff-management.component').then((module) => module.StaffManagementComponent) }
    ]
  },
  { path: 'manager', canActivate: [requireManagerAccess], loadComponent: () => import('./features/manager/pages/manager-portal/manager-portal.component').then((module) => module.ManagerPortalComponent) },
  { path: 'tenant', canActivate: [requireRole('Tenant')], loadComponent: () => import('./features/tenant/pages/tenant-portal/tenant-portal.component').then((module) => module.TenantPortalComponent) },
  { path: 'login', canActivate: [redirectSignedIn], loadComponent: () => import('./features/auth/components/auth-page/auth-page.component').then((module) => module.AuthPageComponent) },
  { path: 'register', canActivate: [redirectSignedIn], loadComponent: () => import('./features/auth/components/auth-page/auth-page.component').then((module) => module.AuthPageComponent) },
  { path: 'setup', canActivate: [requireRole('Admin')], loadComponent: () => import('./features/auth/components/auth-page/auth-page.component').then((module) => module.AuthPageComponent) },
  { path: 'auth', pathMatch: 'full', redirectTo: 'login' },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' }
];
