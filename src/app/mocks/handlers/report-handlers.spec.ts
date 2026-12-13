import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { ApiResponse } from '@core/http';
import { AdminSummaryReport, ManagerDashboardSummary, TenantHomeSummary } from '@core/models';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';

describe('report mock handlers', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('rejects unauthenticated and tenant callers', async () => {
    const http = TestBed.inject(HttpClient);
    await expect(firstValueFrom(http.get('/api/v1/reports/summary', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 401 });

    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    await expect(firstValueFrom(http.get('/api/v1/reports/summary', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 403 });
  });

  it('computes accurate aggregate KPIs and narrows metrics by propertyId', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    const allSummary = (await firstValueFrom(
      http.get<ApiResponse<AdminSummaryReport>>('/api/v1/reports/summary', { params: { latency: '0' } }),
    )).data;

    expect(allSummary.propertyId).toBe('all');
    expect(allSummary.occupancyByProperty).toHaveLength(3);
    expect(allSummary.collections6Months).toHaveLength(6);
    expect(allSummary.kpis.totalBeds).toBe(db.get('beds').length);
    expect(allSummary.duesAging.reduce((sum, bucket) => sum + bucket.amount, 0)).toBe(allSummary.kpis.outstandingDues);

    const sunriseSummary = (await firstValueFrom(
      http.get<ApiResponse<AdminSummaryReport>>('/api/v1/reports/summary', {
        params: { latency: '0', propertyId: 'prop_sunrise' },
      }),
    )).data;

    const sunriseBeds = db.get('beds').filter((bed) => bed.propertyId === 'prop_sunrise');
    expect(sunriseSummary.propertyId).toBe('prop_sunrise');
    expect(sunriseSummary.occupancyByProperty).toHaveLength(1);
    expect(sunriseSummary.kpis.totalBeds).toBe(sunriseBeds.length);
    expect(sunriseSummary.kpis.outstandingDues).toBeLessThan(allSummary.kpis.outstandingDues);
    expect(sunriseSummary.pendingApprovals.every((item) => item.propertyId === 'prop_sunrise')).toBe(true);
    expect(sunriseSummary.overdueTenants.every((item) => item.propertyId === 'prop_sunrise')).toBe(true);
  });

  it('enforces manager property scope on summary queries', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);

    const scoped = (await firstValueFrom(
      http.get<ApiResponse<AdminSummaryReport>>('/api/v1/reports/summary', { params: { latency: '0' } }),
    )).data;
    expect(scoped.occupancyByProperty.map((item) => item.propertyId)).toEqual(['prop_sunrise', 'prop_lotus']);

    await expect(
      firstValueFrom(http.get('/api/v1/reports/summary', { params: { latency: '0', propertyId: 'prop_urban' } })),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('scopes manager dashboard summary and respects visitors flag per property', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);

    const allAssigned = (await firstValueFrom(
      http.get<ApiResponse<ManagerDashboardSummary>>('/api/v1/reports/manager-summary', { params: { latency: '0' } }),
    )).data;
    expect(allAssigned.occupancyByProperty.map((item) => item.propertyId)).toEqual(['prop_sunrise', 'prop_lotus']);
    expect(allAssigned.visitorsEnabled).toBe(true);

    const lotus = (await firstValueFrom(
      http.get<ApiResponse<ManagerDashboardSummary>>('/api/v1/reports/manager-summary', {
        params: { latency: '0', propertyId: 'prop_lotus' },
      }),
    )).data;
    expect(lotus.visitorsEnabled).toBe(false);
    expect(lotus.todayVisitors).toEqual([]);
    expect(lotus.kpis.todayVisitorsCount).toBe(0);

    await expect(
      firstValueFrom(http.get('/api/v1/reports/manager-summary', { params: { latency: '0', propertyId: 'prop_urban' } })),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('returns isolated tenant home summary and obeys property feature flags', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    await expect(firstValueFrom(http.get('/api/v1/reports/tenant-home', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 403 });

    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const sunriseHome = (await firstValueFrom(
      http.get<ApiResponse<TenantHomeSummary>>('/api/v1/reports/tenant-home', { params: { latency: '0' } }),
    )).data;
    expect(sunriseHome.stay?.propertyId).toBe('prop_sunrise');
    expect(sunriseHome.features).toEqual({ mess: true, announcements: true, visitors: true });
    expect(sunriseHome.todayMenu).not.toBeNull();
    expect(sunriseHome.announcements.length).toBeGreaterThan(0);

    const urbanTenant = db.get('tenants').find((tenant) => tenant.propertyId === 'prop_urban');
    expect(urbanTenant).toBeDefined();
    await firstValueFrom(auth.login(urbanTenant!.email, 'demo1234'));
    const urbanHome = (await firstValueFrom(
      http.get<ApiResponse<TenantHomeSummary>>('/api/v1/reports/tenant-home', { params: { latency: '0' } }),
    )).data;
    expect(urbanHome.features).toEqual({ mess: false, announcements: false, visitors: false });
    expect(urbanHome.todayMenu).toBeNull();
    expect(urbanHome.announcements).toEqual([]);
  });
});
