import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse } from '@core/http';
import { AdminSummaryReport } from '@core/models';

@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly http = inject(HttpClient);

  getAdminSummary(propertyId = 'all'): Observable<AdminSummaryReport> {
    let params = new HttpParams();
    if (propertyId && propertyId !== 'all') {
      params = params.set('propertyId', propertyId);
    }
    return this.http
      .get<ApiResponse<AdminSummaryReport>>('/api/v1/reports/summary', { params })
      .pipe(map((response) => response.data));
  }
}
