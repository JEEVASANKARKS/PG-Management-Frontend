import { ID, Money } from './common.model';

export const INCLUSION_VALUES = ['food', 'electricity', 'wifi', 'laundry', 'housekeeping', 'ac'] as const;
export type Inclusion = (typeof INCLUSION_VALUES)[number];
export const INCLUSION_LABELS: Record<Inclusion, string> = {
  food: 'Food',
  electricity: 'Electricity',
  wifi: 'Wi-Fi',
  laundry: 'Laundry',
  housekeeping: 'Housekeeping',
  ac: 'Air conditioning',
};

export const PACKAGE_STATUS_VALUES = ['active', 'archived'] as const;
export type PackageStatus = (typeof PACKAGE_STATUS_VALUES)[number];
export const PACKAGE_STATUS_LABELS: Record<PackageStatus, string> = {
  active: 'Active',
  archived: 'Archived',
};

export interface Package {
  id: ID;
  propertyId: ID;
  name: string;
  monthlyRent: Money;
  deposit: Money;
  inclusions: Inclusion[];
  gstApplicable: boolean;
  status: PackageStatus;
}
