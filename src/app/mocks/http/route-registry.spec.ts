import { MockRouteRegistry } from '@mocks/http';

describe('MockRouteRegistry', () => {
  it('matches static and parameterized paths without matching near misses', () => {
    const registry = new MockRouteRegistry();
    registry.register('GET', '/api/v1/properties/:id', () => ({ body: { data: null }, status: 200 }));
    registry.register('GET', '/api/v1/properties/settings', () => ({ body: { data: null }, status: 200 }));

    expect(registry.match('GET', '/api/v1/properties/prop_1')?.params).toEqual({ id: 'prop_1' });
    expect(registry.match('GET', '/api/v1/properties/settings')?.params).toEqual({});
    expect(registry.match('POST', '/api/v1/properties/prop_1')).toBeUndefined();
  });
});
