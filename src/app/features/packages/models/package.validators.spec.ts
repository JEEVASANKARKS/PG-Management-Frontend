import { validatePackageForm } from './package.validators';

describe('package form validation', () => {
  it('rejects missing names and negative amounts', () => {
    const errors = validatePackageForm({
      name: '',
      monthlyRent: -1,
      deposit: 1.5,
      inclusions: [],
      gstApplicable: false,
      status: 'active',
    });
    expect(errors['name']).toBeTruthy();
    expect(errors['monthlyRent']).toBeTruthy();
    expect(errors['deposit']).toBeTruthy();
  });
});
