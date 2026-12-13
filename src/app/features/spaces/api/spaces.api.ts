import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse } from '@core/http';
import { OccupancyFloor, OccupancyStats } from '../models/spaces.models';

export interface SpacesResponse {
  floors: OccupancyFloor[];
  stats: OccupancyStats;
}

@Injectable({ providedIn: 'root' })
export class SpacesApi {
  private readonly http = inject(HttpClient);

  list(propertyId: string, filters: Record<string, string> = {}): Observable<SpacesResponse> {
    let params = new HttpParams().set('propertyId', propertyId).set('latency', '0');
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params = params.set(key.startsWith('filter.') ? key : `filter.${key}`, value);
    });
    return this.http.get<ApiResponse<SpacesResponse>>('/api/v1/spaces', { params })
      .pipe(map((response) => response.data));
  }
}
