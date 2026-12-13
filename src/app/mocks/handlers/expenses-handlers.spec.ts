import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { ApiResponse } from '@core/http';
import { Expense } from '@core/models';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';

describe('expenses mock handlers', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('lists expenses, computes monthly summary vs collections, creates expense, and exports CSV', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);

    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    await expect(firstValueFrom(http.get('/api/v1/expenses', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 403 });

    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const result = await firstValueFrom(
      http.get<ApiResponse<Expense[]> & { monthlySummary?: { collections: number; expenses: number; net: number }; excludedCount?: number }>(
        '/api/v1/expenses',
        { params: { latency: '0', pageSize: '50' } },
      ),
    );
    expect(result.data.every((item) => item.propertyId === 'prop_sunrise')).toBe(true);
    expect(result.excludedCount).toBe(2);
    expect(result.monthlySummary).toBeDefined();
    expect(result.monthlySummary!.net).toBe(result.monthlySummary!.collections - result.monthlySummary!.expenses);

    const created = (await firstValueFrom(
      http.post<ApiResponse<Expense>>(
        '/api/v1/expenses',
        { propertyId: 'prop_sunrise', category: 'Repairs', amount: 45000, date: new Date().toISOString().slice(0, 10), vendor: 'FixIt' },
        { params: { latency: '0' } },
      ),
    )).data;
    expect(created.amount).toBe(45000);

    const csvResult = (await firstValueFrom(
      http.get<ApiResponse<{ csv: string; fileName: string }>>('/api/v1/expenses/export', { params: { latency: '0' } }),
    )).data;
    expect(csvResult.csv).toContain('"Date","Property","Category","Vendor","Amount (INR)","Note"');
    expect(csvResult.csv).toContain('FixIt');
  });

  it('returns 404 when expenses feature flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);

    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    await expect(
      firstValueFrom(http.get('/api/v1/expenses', { params: { latency: '0', propertyId: 'prop_lotus' } })),
    ).rejects.toMatchObject({ status: 404 });

    const workspace = db.get('workspaces')[0];
    db.replace('workspaces', [{ ...workspace, featureCatalog: { ...workspace.featureCatalog, expenses: false } }]);
    await expect(firstValueFrom(http.get('/api/v1/expenses', { params: { latency: '0' } }))).rejects.toMatchObject({ status: 404 });
  });
});
