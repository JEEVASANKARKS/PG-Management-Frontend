import { validatePropertyForm } from './property.validators';
import { PropertyFormValue } from './property-list-item';

describe('property form validation', () => {
  it('requires valid address and GST values', () => {
    const value: PropertyFormValue = {
      name: '',
      code: 'A',
      type: 'co_ed',
      status: 'active',
      line1: '',
      city: '',
      state: '',
      pincode: '123',
      gstEnabled: true,
      gstRatePercent: 29,
      gstMode: 'additional',
    };
    const errors = validatePropertyForm(value);
    expect(errors['name']).toBeTruthy();
    expect(errors['code']).toBeTruthy();
    expect(errors['pincode']).toBeTruthy();
    expect(errors['gstRatePercent']).toBeTruthy();
  });
});
