import { KycDocument, KycDocumentStatus, KycStatus } from '@core/models';

export interface OnboardingValue {
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  occupation: string;
  emergencyName: string;
  emergencyPhone: string;
  relation: string;
  propertyId: string;
  bedId?: string;
}

export function deriveKycStatus(documents: readonly KycDocument[]): KycStatus {
  if (documents.length === 0) return 'not_submitted';
  if (documents.some((document) => document.status === 'rejected')) return 'rejected';
  if (documents.every((document) => document.status === 'verified')) return 'verified';
  return 'pending';
}

export function deriveDocumentStatus(documents: readonly KycDocument[], status: KycDocumentStatus): KycStatus {
  const updated = documents.length ? documents : [];
  if (status === 'rejected') return 'rejected';
  if (updated.every((document) => document.status === 'verified') && updated.length > 0) return 'verified';
  return 'pending';
}

export function validateOnboarding(value: OnboardingValue): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!value.fullName.trim()) errors['fullName'] = 'Full name is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)) errors['email'] = 'Enter a valid email address.';
  if (!/^\+?\d{10,13}$/.test(value.phone.replace(/\s/g, ''))) errors['phone'] = 'Enter a valid phone number.';
  if (!value.dob) errors['dob'] = 'Date of birth is required.';
  if (!value.emergencyName.trim()) errors['emergencyName'] = 'Emergency contact name is required.';
  if (!/^\+?\d{10,13}$/.test(value.emergencyPhone.replace(/\s/g, ''))) errors['emergencyPhone'] = 'Enter a valid emergency phone number.';
  if (!value.relation.trim()) errors['relation'] = 'Relationship is required.';
  if (!value.propertyId) errors['propertyId'] = 'Select a property.';
  return errors;
}
