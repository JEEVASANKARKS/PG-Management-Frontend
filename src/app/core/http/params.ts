import { HttpParams } from '@angular/common/http';

import { ListQuery } from './list-query';

export function buildListParams(query: Partial<ListQuery> = {}): HttpParams {
  let params = new HttpParams();
  if (query.page !== undefined) params = params.set('page', query.page);
  if (query.pageSize !== undefined) params = params.set('pageSize', query.pageSize);
  if (query.q) params = params.set('q', query.q);
  if (query.sort) params = params.set('sort', query.sort);
  if (query.propertyId) params = params.set('propertyId', query.propertyId);
  for (const [key, value] of Object.entries(query.filters ?? {})) {
    params = params.set(`filter.${key}`, value);
  }
  return params;
}
