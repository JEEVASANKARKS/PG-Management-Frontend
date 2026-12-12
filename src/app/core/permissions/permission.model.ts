import { Role } from '@core/models';

export const PERMISSION_VALUES = [
  'property.view', 'property.manage', 'property.features.manage', 'property.managers.assign', 'space.view', 'space.manage', 'space.request', 'space.maintenance', 'package.manage', 'approval.decide', 'approval.view', 'tenant.view', 'tenant.manage', 'tenant.kyc.submit', 'tenant.kyc.review', 'tenant.allocate', 'billing.view', 'billing.manage', 'complaint.create', 'complaint.view', 'complaint.manage', 'notification.view', 'mess.view', 'mess.manage', 'visitor.manage', 'gatepass.request', 'gatepass.decide', 'announcement.view', 'announcement.manage', 'expense.manage', 'report.view', 'audit.view', 'settings.manage',
] as const;
export type PermissionKey = (typeof PERMISSION_VALUES)[number];

const adminPermissions: readonly PermissionKey[] = [
  'property.view', 'property.manage', 'property.features.manage', 'property.managers.assign', 'space.view', 'space.manage', 'space.maintenance', 'package.manage', 'approval.decide', 'approval.view', 'tenant.view', 'tenant.manage', 'tenant.kyc.review', 'tenant.allocate', 'billing.view', 'billing.manage', 'complaint.view', 'complaint.manage', 'notification.view', 'mess.view', 'mess.manage', 'visitor.manage', 'gatepass.decide', 'announcement.view', 'announcement.manage', 'expense.manage', 'report.view', 'audit.view', 'settings.manage',
];
const managerPermissions: readonly PermissionKey[] = [
  'property.view', 'space.view', 'space.request', 'space.maintenance', 'approval.view', 'tenant.view', 'tenant.manage', 'tenant.kyc.review', 'tenant.allocate', 'billing.view', 'complaint.create', 'complaint.view', 'complaint.manage', 'notification.view', 'mess.view', 'visitor.manage', 'gatepass.decide', 'announcement.view', 'announcement.manage',
];
const tenantPermissions: readonly PermissionKey[] = [
  'property.view', 'tenant.view', 'tenant.kyc.submit', 'billing.view', 'complaint.create', 'complaint.view', 'notification.view', 'mess.view', 'gatepass.request', 'announcement.view',
];

export const PERMISSIONS_BY_ROLE: Record<Role, readonly PermissionKey[]> = { admin: adminPermissions, manager: managerPermissions, tenant: tenantPermissions };
