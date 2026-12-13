import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { ApiResponse } from '@core/http';
import { Announcement } from '@core/models';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';

describe('announcements mock handlers', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('publishes and edits announcements with scope, notifications, pinned-first order, and expiry filtering', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const created = (await firstValueFrom(
      http.post<ApiResponse<Announcement>>(
        '/api/v1/announcements',
        {
          title: 'Water tank maintenance',
          body: 'Supply paused from 2 PM to 4 PM.',
          propertyIds: ['prop_sunrise'],
          pinned: true,
        },
        { params: { latency: '0' } },
      ),
    )).data;
    expect(created.pinned).toBe(true);
    expect(db.get('notifications').some((n) => n.recipientUserId === 'usr_tenant_1' && n.type === 'announcement.published')).toBe(true);

    const updated = (await firstValueFrom(
      http.patch<ApiResponse<Announcement>>(
        `/api/v1/announcements/${created.id}`,
        {
          title: 'Water tank maintenance (updated)',
          body: 'Supply paused from 3 PM to 4 PM.',
          propertyIds: ['prop_sunrise'],
          pinned: true,
        },
        { params: { latency: '0' } },
      ),
    )).data;
    expect(updated.title).toContain('updated');

    await expect(
      firstValueFrom(
        http.post(
          '/api/v1/announcements',
          { title: 'X', body: 'Y', propertyIds: ['prop_urban'], pinned: false },
          { params: { latency: '0' } },
        ),
      ),
    ).rejects.toMatchObject({ status: 403 });

    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    await firstValueFrom(
      http.post(
        '/api/v1/announcements',
        {
          title: 'Expired notice',
          body: 'Old update.',
          propertyIds: ['prop_sunrise'],
          pinned: false,
          expiresAt: '2020-01-01',
        },
        { params: { latency: '0' } },
      ),
    );

    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const tenantFeed = (await firstValueFrom(
      http.get<ApiResponse<Announcement[]>>('/api/v1/announcements', { params: { latency: '0', pageSize: '50' } }),
    )).data;
    expect(tenantFeed[0].pinned).toBe(true);
    expect(tenantFeed.some((item) => item.title === 'Expired notice')).toBe(false);
  });

  it('returns 404 when announcements feature flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    await expect(
      firstValueFrom(http.get('/api/v1/announcements', { params: { latency: '0', propertyId: 'prop_urban' } })),
    ).rejects.toMatchObject({ status: 404 });

    const workspace = db.get('workspaces')[0];
    db.replace('workspaces', [{ ...workspace, featureCatalog: { ...workspace.featureCatalog, announcements: false } }]);
    await expect(
      firstValueFrom(http.get('/api/v1/announcements', { params: { latency: '0' } })),
    ).rejects.toMatchObject({ status: 404 });
  });
});
