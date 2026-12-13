import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse } from '@core/http';
import { Workspace } from '@core/models';

@Injectable({ providedIn: 'root' })
export class SettingsApi {
  private readonly http = inject(HttpClient);

  get(): Observable<Workspace> {
    return this.http.get<ApiResponse<Workspace>>('/api/v1/settings', { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }

  update(workspace: Workspace): Observable<Workspace> {
    return this.http.patch<ApiResponse<Workspace>>('/api/v1/settings', workspace, { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }

  resetDemo(): Observable<Workspace> {
    return this.http.post<ApiResponse<Workspace>>('/api/v1/settings/demo/reset', {}, { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }
}
