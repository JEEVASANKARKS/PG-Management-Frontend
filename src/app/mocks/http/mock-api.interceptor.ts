import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, defer, from, mergeMap, of, throwError, timer } from 'rxjs';

import { failure, ListQuery } from '@core/http';
import { MockDb } from '@mocks/db';
import { MockRouteRegistry } from './route-registry';

const DEFAULT_LATENCY_MIN = 250;
const DEFAULT_LATENCY_MAX = 600;

function parseQuery(request: Parameters<HttpInterceptorFn>[0]): ListQuery {
  const filters: Record<string, string> = {};
  for (const key of request.params.keys()) {
    if (key.startsWith('filter.')) {
      const value = request.params.get(key);
      if (value !== null) filters[key.slice('filter.'.length)] = value;
    }
  }
  return {
    filters,
    page: Number(request.params.get('page') ?? 1),
    pageSize: Number(request.params.get('pageSize') ?? 10),
    propertyId: request.params.get('propertyId') ?? undefined,
    q: request.params.get('q') ?? undefined,
    sort: request.params.get('sort') ?? undefined,
  };
}

function authenticatedUser(request: Parameters<HttpInterceptorFn>[0], db: MockDb) {
  const header = request.headers.get('Authorization');
  if (!header?.startsWith('Bearer mock.')) return undefined;
  const id = header.slice('Bearer mock.'.length);
  return db.get('users').find((user) => user.id === id);
}

export const mockApiInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.urlWithParams.startsWith('/api/v1/')) return next(request);

  const db = inject(MockDb);
  const registry = inject(MockRouteRegistry);
  const path = request.urlWithParams.split('?')[0];
  const match = registry.match(request.method, path);
  if (!match) return next(request);

  const failureRate = Number(request.params.get('fail') ?? 0);
  const latencyParam = Number(request.params.get('latency') ?? Number.NaN);
  const latency = Number.isNaN(latencyParam)
    ? Math.floor(Math.random() * (DEFAULT_LATENCY_MAX - DEFAULT_LATENCY_MIN + 1)) + DEFAULT_LATENCY_MIN
    : Math.max(0, latencyParam);
  const context = {
    currentUser: authenticatedUser(request, db),
    db,
    params: match.params,
    query: parseQuery(request),
    request,
  };

  return timer(latency).pipe(
    mergeMap(() => {
      if (failureRate > 0 && Math.random() < failureRate) {
        return throwError(() => new HttpErrorResponse({
          error: failure({ code: 'INTERNAL_ERROR', message: 'Simulated demo failure.' }),
          status: 500,
          statusText: 'Simulated failure',
          url: request.urlWithParams,
        }));
      }
      return defer(() => from(Promise.resolve(match.handler(context))));
    }),
    mergeMap((result) =>
      result.status >= 400
        ? throwError(() => new HttpErrorResponse({
            error: result.body,
            status: result.status,
            url: request.urlWithParams,
          }))
        : of(new HttpResponse({ body: result.body, status: result.status, url: request.urlWithParams })),
    ),
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) return throwError(() => error);
      return throwError(() => new HttpErrorResponse({
        error: failure({ code: 'INTERNAL_ERROR', message: 'Mock handler failed.' }),
        status: 500,
        url: request.urlWithParams,
      }));
    }),
  );
};
