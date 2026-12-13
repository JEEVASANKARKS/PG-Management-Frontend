import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery } from '@core/http';
import { TenantDetailView, TenantListItem } from '../models/tenant-list-item';
import { OnboardingValue } from '../models/tenant.validators';
import { KycDocument, KycDocumentStatus, Tenant } from '@core/models';

@Injectable({ providedIn: 'root' })
export class TenantsApi {
  private readonly http = inject(HttpClient);

  list(query: ListQuery): Observable<{ data: TenantListItem[]; meta?: ListMeta }> {
    let params = new HttpParams().set('page', String(query.page)).set('pageSize', String(query.pageSize)).set('latency', '0');
    if (query.q) params = params.set('q', query.q);
    if (query.sort) params = params.set('sort', query.sort);
    Object.entries(query.filters).forEach(([key, value]) => params = params.set(`filter.${key}`, value));
    return this.http.get<ApiResponse<TenantListItem[]>>('/api/v1/tenants', { params }).pipe(map((response) => ({ data: response.data, meta: response.meta })));
  }

  get(id: string): Observable<TenantDetailView> {
    return this.http.get<ApiResponse<TenantDetailView>>(`/api/v1/tenants/${id}`, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  onboard(value: OnboardingValue): Observable<Tenant> {
    return this.http.post<ApiResponse<Tenant>>('/api/v1/tenants', value, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  reviewDocument(tenantId: string, documentId: string, status: KycDocumentStatus, note: string): Observable<Tenant> {
    return this.http.patch<ApiResponse<Tenant>>(`/api/v1/tenants/${tenantId}/kyc/${documentId}`, { status, note }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  submitDocument(tenantId: string, document: KycDocument): Observable<Tenant> {
    return this.http.post<ApiResponse<Tenant>>(`/api/v1/tenants/${tenantId}/kyc`, document, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }
}
