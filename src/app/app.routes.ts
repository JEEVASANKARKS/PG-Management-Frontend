import { Routes } from '@angular/router';

import { authGuard, guestGuard, roleGuard, roleHomeGuard } from '@core/auth';
import { environment } from '@env/environment';

const placeholder = () => import('./shared/pages/route-placeholder.component').then((module) => module.RoutePlaceholderComponent);
const page = (title: string, session = 'S1.4') => ({ loadComponent: placeholder, data: { title, session } });

const adminChildren: Routes = [
  { path: 'dashboard', ...page('Admin dashboard', 'S8.1') },
  { path: 'properties', ...page('Properties', 'S3.1') },
  { path: 'properties/:propertyId', children: ['overview', 'spaces', 'packages', 'features', 'team'].map((path) => ({ path, ...page(path[0].toUpperCase() + path.slice(1), 'S3.2') })) },
  ...['spaces', 'tenants', 'billing', 'complaints', 'approvals', 'notifications', 'settings', 'profile', 'mess', 'visitors', 'announcements', 'expenses', 'reports', 'audit'].map((path) => ({ path, ...page(path[0].toUpperCase() + path.slice(1)) })),
  { path: 'tenants/:tenantId', ...page('Tenant detail', 'S5.1') },
  { path: 'complaints/:id', ...page('Complaint detail', 'S7.1') },
];

const managerChildren: Routes = [
  ...['dashboard', 'properties', 'spaces', 'requests', 'tenants', 'billing', 'complaints', 'notifications', 'profile', 'mess', 'visitors', 'announcements'].map((path) => ({ path, ...page(path[0].toUpperCase() + path.slice(1), path === 'dashboard' ? 'S8.2' : undefined) })),
  { path: 'properties/:propertyId', ...page('Property detail', 'S3.2') },
  { path: 'tenants/:tenantId', ...page('Tenant detail', 'S5.1') },
  { path: 'complaints/:id', ...page('Complaint detail', 'S7.1') },
];

const tenantChildren: Routes = [
  { path: 'home', ...page('Tenant home', 'S8.2') },
  ...['bills', 'complaints', 'notifications', 'profile', 'mess', 'gate-pass', 'announcements'].map((path) => ({ path, ...page(path[0].toUpperCase() + path.slice(1)) })),
  { path: 'bills/:billId', ...page('Bill detail', 'S6.3') },
  { path: 'complaints/new', ...page('New complaint', 'S7.1') },
  { path: 'complaints/:id', ...page('Complaint detail', 'S7.1') },
];

export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], ...page('Sign in') },
  { path: '403', ...page('Access denied') },
  { path: '404', ...page('Page not found') },
  { path: 'admin', canActivate: [authGuard, roleGuard], data: { role: 'admin', title: 'Admin' }, children: adminChildren },
  { path: 'manager', canActivate: [authGuard, roleGuard], data: { role: 'manager', title: 'Manager' }, children: managerChildren },
  { path: 'tenant', canActivate: [authGuard, roleGuard], data: { role: 'tenant', title: 'Tenant' }, children: tenantChildren },
  ...(environment.production ? [] : [{ path: 'dev/kit', ...page('UI kit', 'S2.2') }]),
  { path: '', canActivate: [roleHomeGuard], ...page('Redirecting') },
  { path: '**', redirectTo: '/404' },
];
