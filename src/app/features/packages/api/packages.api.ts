import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery } from '@core/http';
import { Package } from '@core/models';
import { PackageFormValue } from '../models/package.validators';

export interface PackageListItem extends Package {
  usedByBeds: number;
  monthlyRentLabel: string;
  depositLabel: string;
}

@Injectable({ providedIn: 'root' })
export class PackagesApi {
  private readonly http = inject(HttpClient);

  list(propertyId: string, query: ListQuery): Observable<{ data: PackageListItem[]; meta?: ListMeta }> {
    let params = new HttpParams().set('propertyId', propertyId).set('page', String(query.page)).set('pageSize', String(query.pageSize)).set('latency', '0');
    if (query.q) params = params.set('q', query.q);
    if (query.sort) params = params.set('sort', query.sort);
    Object.entries(query.filters).forEach(([key, value]) => params = params.set(`filter.${key}`, value));
    return this.http.get<ApiResponse<PackageListItem[]>>('/api/v1/packages', { params }).pipe(map((response) => ({ data: response.data, meta: response.meta })));
  }

  create(propertyId: string, value: PackageFormValue): Observable<Package> {
    return this.http.post<ApiResponse<Package>>('/api/v1/packages', { ...value, propertyId }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  update(propertyId: string, packageId: string, value: PackageFormValue): Observable<Package> {
    return this.http.patch<ApiResponse<Package>>(`/api/v1/packages/${packageId}`, { ...value, propertyId }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  setStatus(propertyId: string, packageId: string, status: Package['status']): Observable<Package> {
    return this.http.patch<ApiResponse<Package>>(`/api/v1/packages/${packageId}/status`, { status, propertyId }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }
}
