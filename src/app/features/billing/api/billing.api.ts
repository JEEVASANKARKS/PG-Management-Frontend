import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery } from '@core/http';
import { Bill } from '@core/models';
import { BillDetailView, BillingListItem } from '../models/billing-list-item';

export interface BillingKpis {
  billed: number;
  collected: number;
  outstanding: number;
  overdueCount: number;
}

@Injectable({ providedIn: 'root' })
export class BillingApi {
  private readonly http = inject(HttpClient);

  list(query: ListQuery): Observable<{ data: BillingListItem[]; meta?: ListMeta; kpis: BillingKpis }> {
    let params = new HttpParams().set('page', String(query.page)).set('pageSize', String(query.pageSize)).set('latency', '0');
    if (query.q) params = params.set('q', query.q);
    if (query.sort) params = params.set('sort', query.sort);
    Object.entries(query.filters).forEach(([key, value]) => params = params.set(`filter.${key}`, value));
    return this.http.get<ApiResponse<BillingListItem[]>>('/api/v1/bills', { params }).pipe(map((response) => {
      const kpis = (response as unknown as { kpis?: BillingKpis }).kpis ?? { billed: 0, collected: 0, outstanding: 0, overdueCount: 0 };
      return { data: response.data, meta: response.meta, kpis };
    }));
  }

  get(id: string): Observable<BillDetailView> {
    return this.http.get<ApiResponse<BillDetailView>>(`/api/v1/bills/${id}`, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  generate(period: string): Observable<Bill[]> {
    return this.http.post<ApiResponse<Bill[]>>('/api/v1/bills/generate', { period }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  recordPayment(id: string, amount: number, method: 'cash' | 'upi' | 'bank_transfer' | 'card', reference: string): Observable<Bill> {
    return this.http.post<ApiResponse<Bill>>(`/api/v1/bills/${id}/payments`, { amount, method, reference }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  voidBill(id: string): Observable<Bill> {
    return this.http.patch<ApiResponse<Bill>>(`/api/v1/bills/${id}/void`, {}, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  adjust(id: string, amount: number, label: string): Observable<Bill> {
    return this.http.patch<ApiResponse<Bill>>(`/api/v1/bills/${id}/adjustment`, { amount, label }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  enterElectricity(propertyId: string, roomId: string, period: string, total: number): Observable<unknown> {
    return this.http.post<ApiResponse<unknown>>('/api/v1/electricity', { propertyId, roomId, period, total }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  tenantList(): Observable<{ data: BillingListItem[]; current?: BillingListItem }> {
    return this.http.get<ApiResponse<BillingListItem[]>>('/api/v1/tenant/bills', { params: { latency: '0', pageSize: '50' } })
      .pipe(map((response) => {
        const payload = response as unknown as { data: BillingListItem[]; current?: BillingListItem };
        return { data: payload.data, current: payload.current };
      }));
  }

  tenantGet(id: string): Observable<BillDetailView> {
    return this.http.get<ApiResponse<BillDetailView>>(`/api/v1/tenant/bills/${id}`, { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }
}
