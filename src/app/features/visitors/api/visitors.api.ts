import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery, buildListParams } from '@core/http';
import { GatePass, Visitor, VisitorStatus } from '@core/models';
import {
  CreateGatePassValue,
  CreateVisitorValue,
  GatePassListItem,
  VisitorListItem,
} from '../models/visitors.model';

export interface ScopedVisitorListResult {
  data: VisitorListItem[];
  meta?: ListMeta;
  enabledPropertyNames: string[];
  excludedCount: number;
}

export interface ScopedGatePassListResult {
  data: GatePassListItem[];
  meta?: ListMeta;
  enabledPropertyNames: string[];
  excludedCount: number;
}

export interface VisitorTenantOption {
  id: string;
  fullName: string;
  propertyId: string;
}

@Injectable({ providedIn: 'root' })
export class VisitorsApi {
  private readonly http = inject(HttpClient);

  listVisitors(query: Partial<ListQuery>): Observable<ScopedVisitorListResult> {
    const params = buildListParams(query);
    return this.http
      .get<ApiResponse<VisitorListItem[]> & { enabledPropertyNames?: string[]; excludedCount?: number }>('/api/v1/visitors', { params })
      .pipe(
        map((response) => ({
          data: response.data,
          meta: response.meta,
          enabledPropertyNames: response.enabledPropertyNames ?? [],
          excludedCount: response.excludedCount ?? 0,
        })),
      );
  }

  createVisitor(value: CreateVisitorValue): Observable<Visitor> {
    return this.http
      .post<ApiResponse<Visitor>>('/api/v1/visitors', value)
      .pipe(map((response) => response.data));
  }

  setVisitorStatus(visitorId: string, status: VisitorStatus): Observable<Visitor> {
    return this.http
      .patch<ApiResponse<Visitor>>(`/api/v1/visitors/${visitorId}/status`, { status })
      .pipe(map((response) => response.data));
  }

  listGatePasses(query: Partial<ListQuery>): Observable<ScopedGatePassListResult> {
    const params = buildListParams(query);
    return this.http
      .get<ApiResponse<GatePassListItem[]> & { enabledPropertyNames?: string[]; excludedCount?: number }>('/api/v1/gate-passes', { params })
      .pipe(
        map((response) => ({
          data: response.data,
          meta: response.meta,
          enabledPropertyNames: response.enabledPropertyNames ?? [],
          excludedCount: response.excludedCount ?? 0,
        })),
      );
  }

  createGatePass(value: CreateGatePassValue): Observable<GatePass> {
    return this.http
      .post<ApiResponse<GatePass>>('/api/v1/gate-passes', value)
      .pipe(map((response) => response.data));
  }

  decideGatePass(passId: string, decision: 'approved' | 'rejected'): Observable<GatePass> {
    return this.http
      .patch<ApiResponse<GatePass>>(`/api/v1/gate-passes/${passId}/decide`, { decision })
      .pipe(map((response) => response.data));
  }

  cancelGatePass(passId: string): Observable<GatePass> {
    return this.http
      .patch<ApiResponse<GatePass>>(`/api/v1/gate-passes/${passId}/cancel`, {})
      .pipe(map((response) => response.data));
  }

  listTenantOptions(): Observable<VisitorTenantOption[]> {
    const params = new HttpParams().set('page', '1').set('pageSize', '50');
    return this.http
      .get<ApiResponse<VisitorTenantOption[]>>('/api/v1/tenants', { params })
      .pipe(map((response) => response.data));
  }
}
