import { createId } from '@core/utils';

describe('id utilities', () => {
  it('creates a prefixed id', () => {
    expect(createId('ten', () => 'fixed')).toBe('ten_fixed');
  });
});
