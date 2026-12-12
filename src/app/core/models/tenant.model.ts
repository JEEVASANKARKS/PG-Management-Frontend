import { ID, ISODate } from './common.model';

export const TENANT_STATUS_VALUES = ['onboarding', 'active', 'checked_out'] as const;
export type TenantStatus = (typeof TENANT_STATUS_VALUES)[number];
export const TENANT_STATUS_LABELS: Record<TenantStatus, string> = {
  onboarding: 'Onboarding',
  active: 'Active',
  checked_out: 'Checked out',
};

export const KYC_STATUS_VALUES = ['not_submitted', 'pending', 'verified', 'rejected'] as const;
export type KycStatus = (typeof KYC_STATUS_VALUES)[number];
export const KYC_STATUS_LABELS: Record<KycStatus, string> = {
  not_submitted: 'Not submitted',
  pending: 'Pending',
  verified: 'Verified',
  rejected: 'Rejected',
};

export const KYC_DOCUMENT_TYPES = ['id_proof', 'address_proof', 'photo', 'institution_or_employer_id'] as const;
export type KycDocumentType = (typeof KYC_DOCUMENT_TYPES)[number];
export const KYC_DOCUMENT_STATUS_VALUES = ['pending', 'verified', 'rejected'] as const;
export type KycDocumentStatus = (typeof KYC_DOCUMENT_STATUS_VALUES)[number];
export const KYC_DOCUMENT_STATUS_LABELS: Record<KycDocumentStatus, string> = {
  pending: 'Pending',
  verified: 'Verified',
  rejected: 'Rejected',
};

export interface EmergencyContact {
  name: string;
  phone: string;
  relation: string;
}

export interface KycDocument {
  id: ID;
  type: KycDocumentType;
  fileName: string;
  status: KycDocumentStatus;
  reviewedBy?: ID;
  reviewNote?: string;
}

export interface Tenant {
  id: ID;
  propertyId: ID;
  fullName: string;
  phone: string;
  email: string;
  gender?: string;
  dob?: ISODate;
  occupation?: string;
  emergencyContact: EmergencyContact;
  status: TenantStatus;
  kycStatus: KycStatus;
  documents: KycDocument[];
}
