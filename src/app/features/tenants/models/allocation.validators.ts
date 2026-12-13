import { AllocationStatus, BedStatus, DepositStatus, KycStatus, TenantStatus } from '@core/models';

export interface AllocationContext {
  bedStatus: BedStatus;
  bedPropertyId: string;
  tenantPropertyId: string;
  tenantStatus: TenantStatus;
  kycStatus: KycStatus;
  hasActiveAllocation: boolean;
  roomStatus: 'pending_approval' | 'active' | 'inactive' | 'rejected';
  floorStatus: 'pending_approval' | 'active' | 'inactive' | 'rejected';
}

export function validateBedAssignment(context: AllocationContext): Record<string, string> {
  const errors: Record<string, string> = {};
  if (context.bedStatus !== 'available') errors['bedStatus'] = 'Bed must be available.';
  if (context.bedPropertyId !== context.tenantPropertyId) errors['propertyId'] = 'Bed and tenant properties must match.';
  if (context.tenantStatus === 'checked_out') errors['tenantStatus'] = 'Checked-out tenants cannot be assigned.';
  if (context.kycStatus !== 'verified') errors['kycStatus'] = 'Tenant KYC must be verified.';
  if (context.hasActiveAllocation) errors['allocation'] = 'Tenant already has an active allocation.';
  if (context.roomStatus !== 'active') errors['roomStatus'] = 'Bed room must be active.';
  if (context.floorStatus !== 'active') errors['floorStatus'] = 'Bed floor must be active.';
  return errors;
}

export function canMoveAllocation(allocationStatus: AllocationStatus, targetAvailable: boolean): Record<string, string> {
  const errors: Record<string, string> = {};
  if (allocationStatus !== 'active') errors['allocation'] = 'Only an active allocation can be moved.';
  if (!targetAvailable) errors['bedStatus'] = 'Target bed must be available.';
  return errors;
}

export function validateCheckout(hasDues: boolean, confirmDues: boolean, depositStatus: DepositStatus): Record<string, string> {
  const errors: Record<string, string> = {};
  if (hasDues && !confirmDues) errors['dues'] = 'Confirm that dues have been handled before check-out.';
  if (depositStatus === 'pending') errors['depositStatus'] = 'Deposit status must be updated before check-out.';
  return errors;
}
