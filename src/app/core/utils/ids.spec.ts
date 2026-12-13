import { createId } from '@core/utils';

describe('id utilities', () => {
  it('creates a prefixed id with custom or default random suffix', () => {
    expect(createId('ten', () => 'fixed')).toBe('ten_fixed');
    expect(createId('bill')).toMatch(/^bill_/);
  });
});
