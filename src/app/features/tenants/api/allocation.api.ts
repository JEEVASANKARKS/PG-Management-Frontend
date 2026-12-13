import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse } from '@core/http';
import { Allocation } from '@core/models';

export interface AllocationActionValue {
  bedId: string;
  depositStatus?: 'pending' | 'paid' | 'refunded';
  confirmDues?: boolean;
  moveToMaintenance?: boolean;
  depositPaid?: boolean;
}

@Injectable({ providedIn: 'root' })
export class AllocationApi {
  private readonly http = inject(HttpClient);

  assign(tenantId: string, value: AllocationActionValue): Observable<Allocation> {
    return this.http.post<ApiResponse<Allocation>>(`/api/v1/tenants/${tenantId}/allocations`, value, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  move(tenantId: string, value: AllocationActionValue): Observable<Allocation> {
    return this.http.patch<ApiResponse<Allocation>>(`/api/v1/tenants/${tenantId}/allocations/current`, value, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  checkout(tenantId: string, value: AllocationActionValue): Observable<Allocation> {
    return this.http.patch<ApiResponse<Allocation>>(`/api/v1/tenants/${tenantId}/allocations/checkout`, value, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  deposit(tenantId: string, status: 'pending' | 'paid' | 'refunded'): Observable<Allocation> {
    return this.http.patch<ApiResponse<Allocation>>(`/api/v1/tenants/${tenantId}/allocations/deposit`, { status }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }
}
