import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { provideMockApi } from '@mocks/http';
import { TenantsStore } from './tenants.store';

describe('TenantsStore', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
  });

  it('loads a scoped tenant list and detail', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const store = TestBed.inject(TenantsStore);
    await store.load({ pageSize: 50 });
    expect(store.data().length).toBeGreaterThan(0);
    await store.loadDetail(store.data()[0].id);
    expect(store.detail()?.tenant.id).toBe(store.data()[0].id);
  });
});
