import { groupBy, paginate, sortBy } from '@core/utils';

describe('list utilities', () => {
  const items = [
    { group: 'b', name: 'Beta' },
    { group: 'a', name: 'Alpha' },
    { group: 'a', name: 'Able' },
  ];

  it('paginates with total metadata', () => {
    expect(paginate(items, 2, 2)).toEqual({
      data: [{ group: 'a', name: 'Able' }],
      meta: { page: 2, pageSize: 2, total: 3 },
    });
  });

  it('sorts and groups items', () => {
    expect(sortBy(items, (item) => item.name).map((item) => item.name)).toEqual(['Able', 'Alpha', 'Beta']);
    expect([...(groupBy(items, (item) => item.group).get('a') ?? [])]).toHaveLength(2);
  });
});
