import { Inclusion, Package } from '@core/models';

export interface PackageFormValue {
  name: string;
  monthlyRent: number;
  deposit: number;
  inclusions: Inclusion[];
  gstApplicable: boolean;
  status: Package['status'];
}

export function validatePackageForm(value: PackageFormValue): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!value.name.trim()) errors['name'] = 'Package name is required.';
  if (!Number.isInteger(value.monthlyRent) || value.monthlyRent < 0) errors['monthlyRent'] = 'Enter a valid monthly rent.';
  if (!Number.isInteger(value.deposit) || value.deposit < 0) errors['deposit'] = 'Enter a valid deposit.';
  return errors;
}
