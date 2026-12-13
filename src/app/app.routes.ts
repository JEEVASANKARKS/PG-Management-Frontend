import { CanActivateFn, Routes } from '@angular/router';

import { authGuard, guestGuard, roleGuard, roleHomeGuard } from '@core/auth';
import { featureGuard } from '@core/features';
import { permissionGuard } from '@core/permissions';
import { environment } from '@env/environment';
import { AppShellComponent } from '@shared/layout';

const placeholder = () => import('./shared/pages/route-placeholder.component').then((module) => module.RoutePlaceholderComponent);
const page = (title: string, session = 'S1.4', data: Record<string, unknown> = {}, guards: CanActivateFn[] = []) => ({ loadComponent: placeholder, canActivate: guards, data: { title, session, ...data } });

const adminChildren: Routes = [
  { path: 'dashboard', loadComponent: () => import('./features/dashboard').then((module) => module.AdminDashboardPageComponent), data: { title: 'Admin dashboard', session: 'S8.1' } },
  { path: 'properties', loadComponent: () => import('./features/properties').then((module) => module.PropertiesPageComponent), canActivate: [permissionGuard], data: { title: 'Properties', permission: 'property.view', session: 'S3.1' } },
  { path: 'properties/:propertyId', loadComponent: () => import('./features/properties').then((module) => module.PropertyDetailPageComponent), canActivate: [permissionGuard], data: { permission: 'property.view', title: 'Property detail', session: 'S3.2' }, children: ['overview', 'spaces', 'packages', 'features', 'team'].map((path) => ({ path, loadComponent: () => import('./features/properties').then((module) => module.PropertyDetailPageComponent), data: { title: path[0].toUpperCase() + path.slice(1), session: 'S3.2' } })) },
  { path: 'spaces', loadComponent: () => import('./features/spaces').then((module) => module.OccupancyPageComponent), canActivate: [permissionGuard], data: { title: 'Spaces', permission: 'space.view', session: 'S4.1' } },
  { path: 'tenants', loadComponent: () => import('./features/tenants').then((module) => module.TenantsPageComponent), canActivate: [permissionGuard], data: { title: 'Tenants', permission: 'tenant.view', session: 'S5.1' } },
  { path: 'tenants/new', loadComponent: () => import('./features/tenants').then((module) => module.TenantOnboardingPageComponent), canActivate: [permissionGuard], data: { title: 'Onboard tenant', permission: 'tenant.manage', session: 'S5.2' } },
  { path: 'billing', loadComponent: () => import('./features/billing').then((module) => module.BillingPageComponent), canActivate: [permissionGuard], data: { title: 'Billing', permission: 'billing.view', session: 'S6.2' } },
  { path: 'complaints', loadComponent: () => import('./features/complaints').then((module) => module.ComplaintsPageComponent), canActivate: [permissionGuard], data: { title: 'Complaints', permission: 'complaint.view', session: 'S7.1' } },
  { path: 'approvals', loadComponent: () => import('./features/approvals').then((module) => module.ApprovalsPageComponent), canActivate: [permissionGuard], data: { title: 'Approvals', permission: 'approval.view', session: 'S4.3' } },
  { path: 'notifications', loadComponent: () => import('./features/notifications').then((module) => module.NotificationsPageComponent), canActivate: [permissionGuard], data: { title: 'Notifications', permission: 'notification.view', session: 'S7.2' } },
  { path: 'settings', loadComponent: () => import('./features/settings').then((module) => module.SettingsPageComponent), canActivate: [permissionGuard], data: { title: 'Settings', permission: 'settings.manage', session: 'S3.4' } },
  { path: 'profile', loadComponent: () => import('./features/settings').then((module) => module.ProfilePageComponent), data: { title: 'Profile', session: 'S3.4' } },
  { path: 'mess', loadComponent: () => import('./features/mess').then((module) => module.MessPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Mess', feature: 'mess', permission: 'mess.view', session: 'S9.1' } },
  { path: 'visitors', loadComponent: () => import('./features/visitors').then((module) => module.VisitorsPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Visitors', feature: 'visitors', permission: 'visitor.manage', session: 'S9.2' } },
  { path: 'announcements', loadComponent: () => import('./features/announcements').then((module) => module.AnnouncementsPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Announcements', feature: 'announcements', permission: 'announcement.view', session: 'S9.3' } },
  { path: 'expenses', loadComponent: () => import('./features/expenses').then((module) => module.ExpensesPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Expenses', feature: 'expenses', permission: 'expense.manage', session: 'S9.4' } },
  { path: 'reports', loadComponent: () => import('./features/reports').then((module) => module.ReportsPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Reports', feature: 'reports', permission: 'report.view', session: 'S9.5' } },
  { path: 'audit', loadComponent: () => import('./features/audit').then((module) => module.AuditPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Audit', feature: 'audit', permission: 'audit.view', session: 'S9.5' } },
  { path: 'tenants/:tenantId', loadComponent: () => import('./features/tenants').then((module) => module.TenantDetailPageComponent), canActivate: [permissionGuard], data: { title: 'Tenant detail', permission: 'tenant.view', session: 'S5.1' }, children: ['profile', 'stay', 'kyc', 'billing', 'complaints'].map((path) => ({ path, loadComponent: () => import('./features/tenants').then((module) => module.TenantDetailPageComponent), data: { title: path[0].toUpperCase() + path.slice(1), session: 'S5.1' } })) },
  { path: 'complaints/:id', loadComponent: () => import('./features/complaints').then((module) => module.ComplaintDetailPageComponent), canActivate: [permissionGuard], data: { title: 'Complaint detail', permission: 'complaint.view', session: 'S7.1' } },
];

const managerChildren: Routes = [
  { path: 'dashboard', loadComponent: () => import('./features/dashboard').then((module) => module.ManagerDashboardPageComponent), data: { title: 'Dashboard', session: 'S8.2' } },
  { path: 'properties', loadComponent: () => import('./features/properties').then((module) => module.PropertiesPageComponent), canActivate: [permissionGuard], data: { title: 'Properties', permission: 'property.view', session: 'S3.1' } },
  { path: 'spaces', loadComponent: () => import('./features/spaces').then((module) => module.OccupancyPageComponent), canActivate: [permissionGuard], data: { title: 'Spaces', permission: 'space.view', session: 'S4.1' } },
  { path: 'requests', loadComponent: () => import('./features/approvals').then((module) => module.MyRequestsPageComponent), canActivate: [permissionGuard], data: { title: 'My requests', permission: 'approval.view', session: 'S4.3' } },
  { path: 'tenants', loadComponent: () => import('./features/tenants').then((module) => module.TenantsPageComponent), canActivate: [permissionGuard], data: { title: 'Tenants', permission: 'tenant.view', session: 'S5.1' } },
  { path: 'billing', loadComponent: () => import('./features/billing').then((module) => module.BillingPageComponent), canActivate: [permissionGuard], data: { title: 'Billing', permission: 'billing.view', session: 'S6.2' } },
  { path: 'complaints', loadComponent: () => import('./features/complaints').then((module) => module.ComplaintsPageComponent), canActivate: [permissionGuard], data: { title: 'Complaints', permission: 'complaint.view', session: 'S7.1' } },
  { path: 'notifications', loadComponent: () => import('./features/notifications').then((module) => module.NotificationsPageComponent), canActivate: [permissionGuard], data: { title: 'Notifications', permission: 'notification.view', session: 'S7.2' } },
  { path: 'profile', loadComponent: () => import('./features/settings').then((module) => module.ProfilePageComponent), data: { title: 'Profile', session: 'S3.4' } },
  { path: 'mess', loadComponent: () => import('./features/mess').then((module) => module.MessPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Mess', feature: 'mess', permission: 'mess.view', session: 'S9.1' } },
  { path: 'visitors', loadComponent: () => import('./features/visitors').then((module) => module.VisitorsPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Visitors', feature: 'visitors', permission: 'visitor.manage', session: 'S9.2' } },
  { path: 'announcements', loadComponent: () => import('./features/announcements').then((module) => module.AnnouncementsPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Announcements', feature: 'announcements', permission: 'announcement.view', session: 'S9.3' } },
  { path: 'properties/:propertyId', loadComponent: () => import('./features/properties').then((module) => module.PropertyDetailPageComponent), canActivate: [permissionGuard], data: { permission: 'property.view', title: 'Property detail', session: 'S3.2' }, children: ['overview', 'spaces', 'packages'].map((path) => ({ path, loadComponent: () => import('./features/properties').then((module) => module.PropertyDetailPageComponent), data: { title: path[0].toUpperCase() + path.slice(1), session: 'S3.2' } })) },
  { path: 'tenants/:tenantId', loadComponent: () => import('./features/tenants').then((module) => module.TenantDetailPageComponent), canActivate: [permissionGuard], data: { title: 'Tenant detail', permission: 'tenant.view', session: 'S5.1' }, children: ['profile', 'stay', 'kyc', 'billing', 'complaints'].map((path) => ({ path, loadComponent: () => import('./features/tenants').then((module) => module.TenantDetailPageComponent), data: { title: path[0].toUpperCase() + path.slice(1), session: 'S5.1' } })) },
  { path: 'complaints/:id', loadComponent: () => import('./features/complaints').then((module) => module.ComplaintDetailPageComponent), canActivate: [permissionGuard], data: { title: 'Complaint detail', permission: 'complaint.view', session: 'S7.1' } },
];

const tenantChildren: Routes = [
  { path: 'home', loadComponent: () => import('./features/dashboard').then((module) => module.TenantHomePageComponent), data: { title: 'Tenant home', session: 'S8.2' } },
  { path: 'bills', loadComponent: () => import('./features/billing').then((module) => module.TenantBillsPageComponent), canActivate: [permissionGuard], data: { title: 'My bills', permission: 'billing.view', session: 'S6.3' } },
  { path: 'complaints', loadComponent: () => import('./features/complaints').then((module) => module.ComplaintsPageComponent), canActivate: [permissionGuard], data: { title: 'Complaints', permission: 'complaint.view', session: 'S7.1' } },
  { path: 'notifications', loadComponent: () => import('./features/notifications').then((module) => module.NotificationsPageComponent), canActivate: [permissionGuard], data: { title: 'Notifications', permission: 'notification.view', session: 'S7.2' } },
  { path: 'profile', loadComponent: () => import('./features/settings').then((module) => module.ProfilePageComponent), data: { title: 'Profile', session: 'S3.4' } },
  { path: 'mess', loadComponent: () => import('./features/mess').then((module) => module.MessPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Mess', feature: 'mess', permission: 'mess.view', session: 'S9.1' } },
  { path: 'gate-pass', loadComponent: () => import('./features/visitors').then((module) => module.VisitorsPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Gate pass', feature: 'visitors', permission: 'gatepass.request', session: 'S9.2' } },
  { path: 'announcements', loadComponent: () => import('./features/announcements').then((module) => module.AnnouncementsPageComponent), canActivate: [featureGuard, permissionGuard], data: { title: 'Announcements', feature: 'announcements', permission: 'announcement.view', session: 'S9.3' } },
  { path: 'bills/:billId', loadComponent: () => import('./features/billing').then((module) => module.TenantBillDetailPageComponent), canActivate: [permissionGuard], data: { title: 'Bill detail', permission: 'billing.view', session: 'S6.3' } },
  { path: 'complaints/new', ...page('New complaint', 'S7.1') },
  { path: 'complaints/:id', loadComponent: () => import('./features/complaints').then((module) => module.ComplaintDetailPageComponent), canActivate: [permissionGuard], data: { title: 'Complaint detail', permission: 'complaint.view', session: 'S7.1' } },
];

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/pages/login.page').then((module) => module.LoginPageComponent), canActivate: [guestGuard], data: { title: 'Sign in' } },
  { path: '403', loadComponent: () => import('./shared/pages/state-pages.component').then((module) => module.ForbiddenPageComponent), data: { title: 'Access denied' } },
  { path: '404', loadComponent: () => import('./shared/pages/state-pages.component').then((module) => module.NotFoundPageComponent), data: { title: 'Page not found' } },
  { path: 'admin', component: AppShellComponent, canActivate: [authGuard, roleGuard], data: { role: 'admin', title: 'Admin' }, children: adminChildren },
  { path: 'manager', component: AppShellComponent, canActivate: [authGuard, roleGuard], data: { role: 'manager', title: 'Manager' }, children: managerChildren },
  { path: 'tenant', component: AppShellComponent, canActivate: [authGuard, roleGuard], data: { role: 'tenant', title: 'Tenant' }, children: tenantChildren },
  ...(environment.production ? [] : [{
    path: 'dev/kit',
    loadComponent: () => import('./shared/pages/kit-page.component').then((module) => module.KitPageComponent),
    data: { title: 'UI kit', session: 'S2.1' },
  }]),
  { path: '', ...page('Redirecting'), canActivate: [roleHomeGuard] },
  { path: '**', redirectTo: '/404' },
];
