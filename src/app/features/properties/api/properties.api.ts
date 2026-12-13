import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery } from '@core/http';
import { Property } from '@core/models';
import { PropertyFormValue, PropertyListItem } from '../models/property-list-item';

@Injectable({ providedIn: 'root' })
export class PropertiesApi {
  private readonly http = inject(HttpClient);

  list(query: ListQuery): Observable<{ data: PropertyListItem[]; meta?: ListMeta }> {
    let params = new HttpParams()
      .set('page', String(query.page))
      .set('pageSize', String(query.pageSize))
      .set('latency', '0');
    if (query.q) params = params.set('q', query.q);
    if (query.sort) params = params.set('sort', query.sort);
    if (query.propertyId) params = params.set('propertyId', query.propertyId);
    Object.entries(query.filters).forEach(([key, value]) => { params = params.set(`filter.${key}`, value); });
    return this.http.get<ApiResponse<PropertyListItem[]>>('/api/v1/properties', { params })
      .pipe(map((response) => ({ data: response.data, meta: response.meta })));
  }

  get(id: string): Observable<Property> {
    return this.http.get<ApiResponse<Property>>(`/api/v1/properties/${id}`, { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }

  create(value: PropertyFormValue): Observable<Property> {
    return this.http.post<ApiResponse<Property>>('/api/v1/properties', value, { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }

  update(id: string, value: PropertyFormValue): Observable<Property> {
    return this.http.patch<ApiResponse<Property>>(`/api/v1/properties/${id}`, value, { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }

  setStatus(id: string, status: Property['status']): Observable<Property> {
    return this.http.patch<ApiResponse<Property>>(`/api/v1/properties/${id}/status`, { status }, { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }
}
