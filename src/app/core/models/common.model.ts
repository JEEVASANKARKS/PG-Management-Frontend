export type ID = string;
export type Money = number;
export type ISODate = string;
export type Period = `${number}-${number}`;

export const ROLE_VALUES = ['admin', 'manager', 'tenant'] as const;
export type Role = (typeof ROLE_VALUES)[number];
export const ROLE_LABELS: Record<Role, string> = {
  admin: 'Admin',
  manager: 'Manager',
  tenant: 'Tenant',
};

export const FEATURE_KEYS = [
  'mess',
  'visitors',
  'announcements',
  'expenses',
  'reports',
  'audit',
] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];
export type FeatureCatalog = Record<FeatureKey, boolean>;

export const FEATURE_LABELS: Record<FeatureKey, string> = {
  mess: 'Mess',
  visitors: 'Visitors and gate pass',
  announcements: 'Announcements',
  expenses: 'Expenses',
  reports: 'Reports',
  audit: 'Audit',
};
