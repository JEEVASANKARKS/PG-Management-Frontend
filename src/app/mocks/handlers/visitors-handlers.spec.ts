import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { ApiResponse } from '@core/http';
import { GatePass, Visitor } from '@core/models';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';

describe('visitors and gate pass mock handlers', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('logs visitors, updates statuses, and returns 404 when visitors flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const list = await firstValueFrom(
      http.get<ApiResponse<Visitor[]> & { excludedCount?: number }>('/api/v1/visitors', { params: { latency: '0', pageSize: '50' } }),
    );
    expect(list.data.every((item) => item.propertyId === 'prop_sunrise')).toBe(true);
    expect(list.excludedCount).toBe(1);

    const created = (await firstValueFrom(
      http.post<ApiResponse<Visitor>>(
        '/api/v1/visitors',
        { propertyId: 'prop_sunrise', tenantId: 'ten_001', name: 'Kiran Rao', phone: '+919811223344', purpose: 'Family visit' },
        { params: { latency: '0' } },
      ),
    )).data;
    expect(created.status).toBe('expected');

    const checkedIn = (await firstValueFrom(
      http.patch<ApiResponse<Visitor>>(`/api/v1/visitors/${created.id}/status`, { status: 'checked_in' }, { params: { latency: '0' } }),
    )).data;
    expect(checkedIn.status).toBe('checked_in');
    expect(checkedIn.inAt).toBeDefined();

    await expect(
      firstValueFrom(http.get('/api/v1/visitors', { params: { latency: '0', propertyId: 'prop_lotus' } })),
    ).rejects.toMatchObject({ status: 404 });

    const workspace = db.get('workspaces')[0];
    db.replace('workspaces', [{ ...workspace, featureCatalog: { ...workspace.featureCatalog, visitors: false } }]);
    await expect(firstValueFrom(http.get('/api/v1/visitors', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 404 });
  });

  it('creates tenant gate pass notifications for managers and decision notifications for tenants', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const requested = (await firstValueFrom(
      http.post<ApiResponse<GatePass>>(
        '/api/v1/gate-passes',
        { type: 'late_entry', from: '2026-12-14', to: '2026-12-14', reason: 'Late train arrival' },
        { params: { latency: '0' } },
      ),
    )).data;
    expect(requested.status).toBe('pending');
    expect(db.get('notifications').some((n) => n.recipientUserId === 'usr_manager_a' && n.type === 'gatepass.requested')).toBe(true);

    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const approved = (await firstValueFrom(
      http.patch<ApiResponse<GatePass>>(`/api/v1/gate-passes/${requested.id}/decide`, { decision: 'approved' }, { params: { latency: '0' } }),
    )).data;
    expect(approved.status).toBe('approved');
    expect(db.get('notifications').some((n) => n.recipientUserId === 'usr_tenant_1' && n.type === 'gatepass.decided')).toBe(true);

    const urbanTenant = db.get('tenants').find((tenant) => tenant.propertyId === 'prop_urban');
    await firstValueFrom(auth.login(urbanTenant!.email, 'demo1234'));
    await expect(firstValueFrom(http.get('/api/v1/gate-passes', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 404 });
  });
});
