import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

import { ApiErrorResponse } from '@core/http';
import { ApiError } from './api-error';

export const errorInterceptor: HttpInterceptorFn = (request, next) => next(request).pipe(
  catchError((error: unknown) => {
    if (error instanceof HttpErrorResponse && isApiErrorResponse(error.error)) return throwError(() => new ApiError(error.error.error, error.status));
    return throwError(() => error);
  }),
);

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return typeof value === 'object' && value !== null && typeof (value as { error?: unknown }).error === 'object' && (value as { error?: { code?: unknown } }).error?.code !== undefined;
}
