import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { provideMockApi } from '@mocks/http';
import { SpacesStore } from './spaces.store';

describe('SpacesStore', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
  });

  it('loads occupancy statistics and filters', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const store = TestBed.inject(SpacesStore);
    await store.load('prop_sunrise');
    expect(store.stats().total).toBe(64);
    expect(store.stats().occupancyPercent).toBeGreaterThan(0);

    store.setFilter('status', 'available');
    await Promise.resolve();
    expect(store.filters()['status']).toBe('available');
  });
});
