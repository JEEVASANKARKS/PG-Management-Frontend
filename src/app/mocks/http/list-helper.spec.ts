import { ListQuery } from '@core/http';
import { applyListQuery } from '@mocks/http';

interface Item {
  id: string;
  name: string;
  propertyId: string;
  status: string;
}

describe('applyListQuery', () => {
  it('searches, filters, sorts, and paginates server-style', () => {
    const items: Item[] = [
      { id: '2', name: 'Beta', propertyId: 'prop_1', status: 'active' },
      { id: '1', name: 'Alpha', propertyId: 'prop_1', status: 'active' },
      { id: '3', name: 'Alpine', propertyId: 'prop_2', status: 'inactive' },
    ];
    const query: ListQuery = {
      filters: { status: 'active' },
      page: 1,
      pageSize: 1,
      propertyId: 'prop_1',
      q: 'a',
      sort: 'name',
    };

    expect(applyListQuery(items, query, {
      filters: { status: (item, value) => item.status === value },
      propertyId: (item) => item.propertyId,
      search: (item) => item.name,
      sorters: { name: (left, right) => left.name.localeCompare(right.name) },
    })).toEqual({
      data: [{ id: '1', name: 'Alpha', propertyId: 'prop_1', status: 'active' }],
      meta: { page: 1, pageSize: 1, total: 2 },
    });
  });
});
