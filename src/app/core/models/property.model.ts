import { FeatureCatalog, ID } from './common.model';
import { MessTimings } from './extended.model';

export const PROPERTY_TYPE_VALUES = ['men', 'women', 'co_ed'] as const;
export type PropertyType = (typeof PROPERTY_TYPE_VALUES)[number];
export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  men: 'Men',
  women: 'Women',
  co_ed: 'Co-ed',
};

export const PROPERTY_STATUS_VALUES = ['draft', 'active', 'inactive'] as const;
export type PropertyStatus = (typeof PROPERTY_STATUS_VALUES)[number];
export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  draft: 'Draft',
  active: 'Active',
  inactive: 'Inactive',
};

export interface PropertyAddress {
  line1: string;
  city: string;
  state: string;
  pincode: string;
}

export interface PropertyBillingSettings {
  gstEnabled: boolean;
  gstRatePercent: number;
  gstMode: 'included' | 'additional';
}

export interface Property {
  id: ID;
  name: string;
  code: string;
  type: PropertyType;
  address: PropertyAddress;
  status: PropertyStatus;
  managerIds: ID[];
  features: FeatureCatalog;
  billing: PropertyBillingSettings;
  messTimings?: MessTimings;
}
