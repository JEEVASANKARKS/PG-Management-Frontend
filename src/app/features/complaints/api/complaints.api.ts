import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery } from '@core/http';
import { Complaint, ComplaintCategory, ComplaintPriority } from '@core/models';
import { ComplaintListItem } from '../models/complaint-list-item';

export interface ComplaintCreateValue {
  category: ComplaintCategory;
  priority: ComplaintPriority;
  description: string;
  attachmentName?: string;
  title: string;
}

@Injectable({ providedIn: 'root' })
export class ComplaintsApi {
  private readonly http = inject(HttpClient);

  list(query: ListQuery): Observable<{ data: ComplaintListItem[]; meta?: ListMeta }> {
    let params = new HttpParams().set('page', String(query.page)).set('pageSize', String(query.pageSize)).set('latency', '0');
    if (query.q) params = params.set('q', query.q);
    Object.entries(query.filters).forEach(([key, value]) => params = params.set(`filter.${key}`, value));
    return this.http.get<ApiResponse<ComplaintListItem[]>>('/api/v1/complaints', { params }).pipe(map((response) => ({ data: response.data, meta: response.meta })));
  }

  get(id: string): Observable<ComplaintListItem> {
    return this.http.get<ApiResponse<ComplaintListItem>>(`/api/v1/complaints/${id}`, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  create(value: ComplaintCreateValue): Observable<Complaint> {
    return this.http.post<ApiResponse<Complaint>>('/api/v1/complaints', value, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  setStatus(id: string, status: Complaint['status']): Observable<Complaint> {
    return this.http.patch<ApiResponse<Complaint>>(`/api/v1/complaints/${id}/status`, { status }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  assign(id: string, assigneeName: string, assigneeUserId?: string): Observable<Complaint> {
    return this.http.patch<ApiResponse<Complaint>>(`/api/v1/complaints/${id}/assign`, { assigneeName, assigneeUserId }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  comment(id: string, text: string): Observable<Complaint> {
    return this.http.post<ApiResponse<Complaint>>(`/api/v1/complaints/${id}/comments`, { text }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }
}
