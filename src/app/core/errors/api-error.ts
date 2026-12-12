import { ApiError as ApiErrorPayload } from '@core/http';

export class ApiError extends Error {
  readonly code: ApiErrorPayload['code'];
  readonly fields?: Record<string, string>;
  readonly status: number;

  constructor(payload: ApiErrorPayload, status = 500) {
    super(payload.message);
    this.name = 'ApiError';
    this.code = payload.code;
    this.fields = payload.fields;
    this.status = status;
  }
}
