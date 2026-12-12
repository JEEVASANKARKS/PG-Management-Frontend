import { ID, ISODate, Money } from './common.model';
import { Inclusion } from './package.model';

export const ALLOCATION_STATUS_VALUES = ['active', 'ended', 'transferred'] as const;
export type AllocationStatus = (typeof ALLOCATION_STATUS_VALUES)[number];
export const ALLOCATION_STATUS_LABELS: Record<AllocationStatus, string> = {
  active: 'Active',
  ended: 'Ended',
  transferred: 'Transferred',
};

export const DEPOSIT_STATUS_VALUES = ['pending', 'paid', 'refunded'] as const;
export type DepositStatus = (typeof DEPOSIT_STATUS_VALUES)[number];
export const DEPOSIT_STATUS_LABELS: Record<DepositStatus, string> = {
  pending: 'Pending',
  paid: 'Paid',
  refunded: 'Refunded',
};

export interface PackageSnapshot {
  packageId: ID;
  name: string;
  monthlyRent: Money;
  deposit: Money;
  inclusions: Inclusion[];
  gstApplicable: boolean;
}

export interface Allocation {
  id: ID;
  tenantId: ID;
  propertyId: ID;
  bedId: ID;
  startDate: ISODate;
  endDate?: ISODate;
  status: AllocationStatus;
  packageSnapshot: PackageSnapshot;
  deposit: {
    amount: Money;
    status: DepositStatus;
  };
}
