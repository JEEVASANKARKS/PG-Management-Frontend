import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { ApiResponse } from '@core/http';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';

describe('reports hub and audit mock handlers', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('serves reports hub and CSV export to admin and returns 404 when reports flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    await expect(firstValueFrom(http.get('/api/v1/reports/hub', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 403 });

    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const hub = (await firstValueFrom(
      http.get<ApiResponse<{ occupancy: unknown[]; collections: unknown[]; duesAging: unknown[]; complaintResolution: unknown[]; excludedCount: number }>>(
        '/api/v1/reports/hub',
        { params: { latency: '0' } },
      ),
    )).data;
    expect(hub.occupancy).toHaveLength(2);
    expect(hub.collections).toHaveLength(6);
    expect(hub.duesAging).toHaveLength(4);
    expect(hub.complaintResolution.length).toBeGreaterThan(0);
    expect(hub.excludedCount).toBe(1);

    const exported = (await firstValueFrom(
      http.get<ApiResponse<{ csv: string; fileName: string }>>('/api/v1/reports/export', {
        params: { latency: '0', 'filter.report': 'collections' },
      }),
    )).data;
    expect(exported.fileName).toBe('report-collections.csv');
    expect(exported.csv).toContain('"Period","Month","Billed (INR)"');

    await expect(
      firstValueFrom(http.get('/api/v1/reports/hub', { params: { latency: '0', propertyId: 'prop_urban' } })),
    ).rejects.toMatchObject({ status: 404 });

    const workspace = db.get('workspaces')[0];
    db.replace('workspaces', [{ ...workspace, featureCatalog: { ...workspace.featureCatalog, reports: false } }]);
    await expect(firstValueFrom(http.get('/api/v1/reports/hub', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 404 });
  });

  it('filters audit events by actor and entity and returns 404 when audit flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const list = await firstValueFrom(
      http.get<ApiResponse<{ actorId: string; entityKind: string }[]> & { actors?: { id: string }[]; excludedCount?: number }>(
        '/api/v1/audit',
        { params: { latency: '0', 'filter.actorId': 'usr_admin', 'filter.entityKind': 'tenant', pageSize: '50' } },
      ),
    );
    expect(list.excludedCount).toBe(1);
    expect(list.data.length).toBeGreaterThan(0);
    expect(list.data.every((item) => item.actorId === 'usr_admin' && item.entityKind === 'tenant')).toBe(true);

    await expect(
      firstValueFrom(http.get('/api/v1/audit', { params: { latency: '0', propertyId: 'prop_urban' } })),
    ).rejects.toMatchObject({ status: 404 });

    const workspace = db.get('workspaces')[0];
    db.replace('workspaces', [{ ...workspace, featureCatalog: { ...workspace.featureCatalog, audit: false } }]);
    await expect(firstValueFrom(http.get('/api/v1/audit', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 404 });
  });
});
