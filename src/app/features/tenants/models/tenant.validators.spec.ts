import { KycDocument } from '@core/models';
import { deriveKycStatus, validateOnboarding } from './tenant.validators';

describe('tenant onboarding validation', () => {
  it('derives KYC status from documents', () => {
    const noDocuments: KycDocument[] = [];
    expect(deriveKycStatus(noDocuments)).toBe('not_submitted');
    expect(deriveKycStatus([
      { id: '1', type: 'id_proof', fileName: 'id.pdf', status: 'verified' },
      { id: '2', type: 'photo', fileName: 'photo.jpg', status: 'pending' },
    ])).toBe('pending');
    expect(deriveKycStatus([
      { id: '1', type: 'id_proof', fileName: 'id.pdf', status: 'verified' },
    ])).toBe('verified');
  });

  it('validates required onboarding fields and formats', () => {
    const errors = validateOnboarding({
      fullName: '',
      email: 'bad',
      phone: '123',
      dob: '',
      gender: '',
      occupation: '',
      emergencyName: '',
      emergencyPhone: 'abc',
      relation: '',
      propertyId: '',
    });
    expect(errors['fullName']).toBeTruthy();
    expect(errors['email']).toBeTruthy();
    expect(errors['phone']).toBeTruthy();
    expect(errors['propertyId']).toBeTruthy();
  });
});
