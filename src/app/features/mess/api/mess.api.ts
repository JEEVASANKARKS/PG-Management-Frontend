import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse } from '@core/http';
import { MenuDay, MessMenuResponse, MessTimings } from '@core/models';

@Injectable({ providedIn: 'root' })
export class MessApi {
  private readonly http = inject(HttpClient);

  getSchedule(propertyId = 'all'): Observable<MessMenuResponse> {
    let params = new HttpParams();
    if (propertyId && propertyId !== 'all') {
      params = params.set('propertyId', propertyId);
    }
    return this.http
      .get<ApiResponse<MessMenuResponse>>('/api/v1/mess', { params })
      .pipe(map((response) => response.data));
  }

  updateDay(propertyId: string, weekday: number, meals: MenuDay['meals']): Observable<MenuDay> {
    return this.http
      .put<ApiResponse<MenuDay>>(`/api/v1/mess/${propertyId}/days/${weekday}`, meals)
      .pipe(map((response) => response.data));
  }

  updateTimings(propertyId: string, timings: MessTimings): Observable<MessTimings> {
    return this.http
      .put<ApiResponse<MessTimings>>(`/api/v1/mess/${propertyId}/timings`, timings)
      .pipe(map((response) => response.data));
  }
}
