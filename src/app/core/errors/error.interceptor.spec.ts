import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ApiError } from './api-error';
import { provideMockApi } from '@mocks/http';

describe('errorInterceptor', () => {
  it('maps API envelopes to ApiError', async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi(true)] });
    try {
      await firstValueFrom(TestBed.inject(HttpClient).get('/api/v1/settings', { params: { latency: '0' } }));
      throw new Error('Expected unauthenticated request to fail');
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError);
      expect((error as ApiError).code).toBe('UNAUTHENTICATED');
      expect((error as ApiError).status).toBe(401);
    }
  });
});
