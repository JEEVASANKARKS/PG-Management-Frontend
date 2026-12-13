import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { ApiResponse } from '@core/http';
import { AdminSummaryReport } from '@core/models';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';

describe('report mock handlers', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideMockApi()] }));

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
});
