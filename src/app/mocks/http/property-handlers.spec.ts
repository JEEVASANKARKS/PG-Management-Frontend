import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ApiResponse } from '@core/http';
import { Property } from '@core/models';
import { AuthService } from '@core/auth';
import { provideMockApi } from './provide-mock-api';

describe('property mock handlers', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideMockApi()] }));

  it('returns only properties in the current user scope', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const response = await firstValueFrom(TestBed.inject(HttpClient).get<ApiResponse<Property[]>>('/api/v1/properties', { params: { latency: '0', pageSize: '50' } }));
    expect(response.data.map((property) => property.id)).toEqual(['prop_sunrise', 'prop_lotus']);
  });

  it('returns a scoped property and hides another property', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const property = await firstValueFrom(http.get<ApiResponse<Property>>('/api/v1/properties/prop_sunrise', { params: { latency: '0' } }));
    expect(property.data.name).toBe('Sunrise Residency');
    try {
      await firstValueFrom(http.get('/api/v1/properties/prop_urban', { params: { latency: '0' } }));
      throw new Error('Expected inaccessible property to fail');
    } catch (error) {
      expect((error as { status: number }).status).toBe(404);
    }
  });
});
