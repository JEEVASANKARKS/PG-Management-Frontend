import { PropertyFormValue } from './property-list-item';

export function validatePropertyForm(value: PropertyFormValue): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!value.name.trim()) errors['name'] = 'Property name is required.';
  if (!/^.{2,20}$/.test(value.code.trim())) errors['code'] = 'Use a code between 2 and 20 characters.';
  if (!value.line1.trim()) errors['line1'] = 'Address is required.';
  if (!value.city.trim()) errors['city'] = 'City is required.';
  if (!value.state.trim()) errors['state'] = 'State is required.';
  if (!/^\d{6}$/.test(value.pincode)) errors['pincode'] = 'Use a 6-digit PIN code.';
  if (value.gstRatePercent < 0 || value.gstRatePercent > 28) errors['gstRatePercent'] = 'GST rate must be between 0 and 28.';
  return errors;
}
