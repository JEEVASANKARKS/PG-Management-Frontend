import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery } from '@core/http';
import { ChangeRequest } from '@core/models';

@Injectable({ providedIn: 'root' })
export class ApprovalsApi {
  private readonly http = inject(HttpClient);

  list(query: ListQuery, mine = false): Observable<{ data: ChangeRequest[]; meta?: ListMeta }> {
    let params = new HttpParams().set('page', String(query.page)).set('pageSize', String(query.pageSize)).set('latency', '0');
    if (mine) params = params.set('mine', 'true');
    if (query.q) params = params.set('q', query.q);
    Object.entries(query.filters).forEach(([key, value]) => params = params.set(`filter.${key}`, value));
    return this.http.get<ApiResponse<ChangeRequest[]>>(mine ? '/api/v1/change-requests/mine' : '/api/v1/change-requests', { params })
      .pipe(map((response) => ({ data: response.data, meta: response.meta })));
  }

  approve(id: string, packageId?: string): Observable<ChangeRequest> {
    return this.http.patch<ApiResponse<ChangeRequest>>(`/api/v1/change-requests/${id}/approve`, { packageId }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  reject(id: string, reason: string): Observable<ChangeRequest> {
    return this.http.patch<ApiResponse<ChangeRequest>>(`/api/v1/change-requests/${id}/reject`, { reason }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  withdraw(id: string): Observable<ChangeRequest> {
    return this.http.patch<ApiResponse<ChangeRequest>>(`/api/v1/change-requests/${id}/withdraw`, {}, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  count(): Observable<number> {
    return this.http.get<ApiResponse<ChangeRequest[]>>('/api/v1/change-requests', { params: { latency: '0', pageSize: '50', 'filter.status': 'pending' } })
      .pipe(map((response) => response.meta?.total ?? response.data.length));
  }
}
