export interface ListMeta {
  page: number;
  pageSize: number;
  total: number;
}

export interface ApiResponse<T> {
  data: T;
  meta?: ListMeta;
}

export interface ApiError {
  code: 'UNAUTHENTICATED' | 'FORBIDDEN' | 'NOT_FOUND' | 'VALIDATION_FAILED' | 'CONFLICT' | 'FEATURE_DISABLED' | 'INTERNAL_ERROR';
  message: string;
  fields?: Record<string, string>;
}

export interface ApiErrorResponse {
  error: ApiError;
}

export function success<T>(data: T, meta?: ListMeta): ApiResponse<T> {
  return meta ? { data, meta } : { data };
}

export function failure(error: ApiError): ApiErrorResponse {
  return { error };
}
