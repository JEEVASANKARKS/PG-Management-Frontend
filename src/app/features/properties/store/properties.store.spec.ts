import { TestBed } from '@angular/core/testing';

import { AuthService } from '@core/auth';
import { provideMockApi } from '@mocks/http';
import { PropertiesStore } from './properties.store';
import { firstValueFrom } from 'rxjs';

describe('PropertiesStore', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
  });

  it('loads scoped property rows for an admin and manager', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const store = TestBed.inject(PropertiesStore);
    await store.load({ pageSize: 50 });
    expect(store.data().map((property) => property.id)).toEqual(['prop_sunrise', 'prop_lotus']);

    auth.logout();
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    await store.load({ pageSize: 50 });
    expect(store.data()).toHaveLength(3);
  });
});
