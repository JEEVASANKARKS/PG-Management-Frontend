import { HttpClient } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ApiResponse } from '@core/http';
import { User } from '@core/models';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';

describe('mock API interceptor', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMockApi()],
    });
    sessionStorage.clear();
    const db = TestBed.inject(MockDb);
    db.resetAndReseed();
  });

  it('returns a typed enveloped response through HttpClient', async () => {
    TestBed.inject(MockDb).insert('users', {
      email: 'admin@example.test',
      id: 'usr_1',
      name: 'Admin',
      role: 'admin',
    });
    const http = TestBed.inject(HttpClient);

    const response = await firstValueFrom(
      http.get<ApiResponse<User>>('/api/v1/auth/me', {
        headers: { Authorization: 'Bearer mock.usr_1' },
        params: { latency: '0' },
      }),
    );

    expect(response.data.id).toBe('usr_1');
  });

  it('returns the standard error envelope for unauthenticated calls', async () => {
    const http = TestBed.inject(HttpClient);

    try {
      await firstValueFrom(http.get('/api/v1/settings', { params: { latency: '0' } }));
      throw new Error('Expected the request to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(HttpErrorResponse);
      expect((error as HttpErrorResponse).error.error.code).toBe('UNAUTHENTICATED');
    }
  });
});
