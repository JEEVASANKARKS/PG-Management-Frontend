import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { ApiResponse } from '@core/http';
import { MenuDay, MessMenuResponse, MessTimings } from '@core/models';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';

describe('mess mock handlers', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('lists only mess-enabled properties in scope and returns 404 when flag is off', async () => {
    const http = TestBed.inject(HttpClient);
    await expect(firstValueFrom(http.get('/api/v1/mess', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 401 });

    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));

    const all = (await firstValueFrom(
      http.get<ApiResponse<MessMenuResponse>>('/api/v1/mess', { params: { latency: '0' } }),
    )).data;
    expect(all.properties.map((item) => item.propertyId)).toEqual(['prop_sunrise', 'prop_lotus']);
    expect(all.excludedCount).toBe(1);

    await expect(
      firstValueFrom(http.get('/api/v1/mess', { params: { latency: '0', propertyId: 'prop_urban' } })),
    ).rejects.toMatchObject({ status: 404 });

    const db = TestBed.inject(MockDb);
    const workspace = db.get('workspaces')[0];
    db.replace('workspaces', [{ ...workspace, featureCatalog: { ...workspace.featureCatalog, mess: false } }]);
    await expect(firstValueFrom(http.get('/api/v1/mess', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 404 });
  });

  it('allows admin to update menu days and timings while keeping manager and tenant read-only', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);

    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const updatedDay = (await firstValueFrom(
      http.put<ApiResponse<MenuDay>>(
        '/api/v1/mess/prop_sunrise/days/1',
        { breakfast: 'Idli and sambar', lunch: 'Bisi bele bath', snacks: 'Samosa', dinner: 'Chapati and dal' },
        { params: { latency: '0' } },
      ),
    )).data;
    expect(updatedDay.meals.breakfast).toBe('Idli and sambar');

    const updatedTimings = (await firstValueFrom(
      http.put<ApiResponse<MessTimings>>(
        '/api/v1/mess/prop_sunrise/timings',
        { breakfast: '07:00 – 09:00', lunch: '12:30 – 14:00', snacks: '17:00 – 18:00', dinner: '19:30 – 21:30' },
        { params: { latency: '0' } },
      ),
    )).data;
    expect(updatedTimings.breakfast).toBe('07:00 – 09:00');

    await expect(
      firstValueFrom(
        http.put('/api/v1/mess/prop_urban/days/1', { breakfast: 'X', lunch: 'Y', snacks: 'Z', dinner: 'W' }, { params: { latency: '0' } }),
      ),
    ).rejects.toMatchObject({ status: 404 });

    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    await expect(
      firstValueFrom(
        http.put('/api/v1/mess/prop_sunrise/days/1', { breakfast: 'X', lunch: 'Y', snacks: 'Z', dinner: 'W' }, { params: { latency: '0' } }),
      ),
    ).rejects.toMatchObject({ status: 403 });

    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    await expect(
      firstValueFrom(
        http.put('/api/v1/mess/prop_sunrise/timings', { breakfast: 'A', lunch: 'B', snacks: 'C', dinner: 'D' }, { params: { latency: '0' } }),
      ),
    ).rejects.toMatchObject({ status: 403 });
  });
});
