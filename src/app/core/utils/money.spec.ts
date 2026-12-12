import { formatInr, roundHalfUp, splitEvenly, sumMoney } from '@core/utils';

describe('money utilities', () => {
  it('splits a total into shares that sum exactly', () => {
    const shares = splitEvenly(100, 3);

    expect(shares).toEqual([34, 33, 33]);
    expect(sumMoney(shares)).toBe(100);
  });

  it('rounds half up for positive and negative values', () => {
    expect(roundHalfUp(12.5)).toBe(13);
    expect(roundHalfUp(-12.5)).toBe(-13);
    expect(roundHalfUp(12.49)).toBe(12);
  });

  it('formats minor units as INR', () => {
    expect(formatInr(12345)).toContain('123.45');
  });
});
