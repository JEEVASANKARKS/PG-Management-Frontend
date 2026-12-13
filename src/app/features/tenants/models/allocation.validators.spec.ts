import { validateBedAssignment, validateCheckout, canMoveAllocation } from './allocation.validators';

describe('allocation lifecycle validation', () => {
  it('returns every bed assignment rejection reason', () => {
    const errors = validateBedAssignment({
      bedStatus: 'occupied',
      bedPropertyId: 'prop_sunrise',
      tenantPropertyId: 'prop_lotus',
      tenantStatus: 'checked_out',
      kycStatus: 'pending',
      hasActiveAllocation: true,
      roomStatus: 'inactive',
      floorStatus: 'inactive',
    });
    expect(Object.keys(errors)).toEqual([
      'bedStatus', 'propertyId', 'tenantStatus', 'kycStatus',
      'allocation', 'roomStatus', 'floorStatus',
    ]);
  });

  it('allows only active allocations to move to available beds', () => {
    expect(canMoveAllocation('active', true)).toEqual({});
    expect(canMoveAllocation('ended', true)['allocation']).toBeTruthy();
  });

  it('requires dues confirmation and deposit update', () => {
    expect(validateCheckout(true, false, 'pending')).toEqual({
      dues: 'Confirm that dues have been handled before check-out.',
      depositStatus: 'Deposit status must be updated before check-out.',
    });
  });
});
