import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListQuery, buildListParams } from '@core/http';
import { ReportTab, ReportsHubResponse } from '../models/reports.model';

@Injectable({ providedIn: 'root' })
export class ReportsApi {
  private readonly http = inject(HttpClient);

  getHub(query: Partial<ListQuery>): Observable<ReportsHubResponse> {
    const params = buildListParams(query);
    return this.http
      .get<ApiResponse<ReportsHubResponse>>('/api/v1/reports/hub', { params })
      .pipe(map((response) => response.data));
  }

  exportCsv(report: ReportTab, query: Partial<ListQuery>): Observable<{ csv: string; fileName: string }> {
    const params = buildListParams({
      ...query,
      filters: { ...(query.filters ?? {}), report },
    });
    return this.http
      .get<ApiResponse<{ csv: string; fileName: string }>>('/api/v1/reports/export', { params })
      .pipe(map((response) => response.data));
  }
}
