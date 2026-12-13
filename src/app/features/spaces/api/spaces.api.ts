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

  addFloor(propertyId: string, label: string, level: number): Observable<unknown> {
    return this.http.post<ApiResponse<unknown>>('/api/v1/spaces/floors', { propertyId, label, level }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  addRoom(propertyId: string, floorId: string, value: { name: string; type: 'single' | 'double' | 'triple' | 'dorm'; capacity: number; amenities: string[]; bedLabels: string[]; packageId?: string }): Observable<unknown> {
    return this.http.post<ApiResponse<unknown>>('/api/v1/spaces/rooms', { propertyId, floorId, ...value }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  addBed(propertyId: string, roomId: string, label: string, packageId?: string): Observable<unknown> {
    return this.http.post<ApiResponse<unknown>>('/api/v1/spaces/beds', { propertyId, roomId, label, packageId }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  updateRoom(propertyId: string, roomId: string, value: { name: string; type: 'single' | 'double' | 'triple' | 'dorm'; capacity: number; amenities: string[] }): Observable<unknown> {
    return this.http.patch<ApiResponse<unknown>>(`/api/v1/spaces/rooms/${roomId}`, { propertyId, ...value }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  updateBed(propertyId: string, bedId: string, value: { label: string; packageId?: string; status: 'available' | 'maintenance' | 'inactive' }): Observable<unknown> {
    return this.http.patch<ApiResponse<unknown>>(`/api/v1/spaces/beds/${bedId}`, { propertyId, ...value }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }

  setBedMaintenance(propertyId: string, bedId: string, maintenance: boolean): Observable<unknown> {
    return this.http.patch<ApiResponse<unknown>>(`/api/v1/spaces/beds/${bedId}/maintenance`, { propertyId, maintenance }, { params: { latency: '0' } }).pipe(map((response) => response.data));
  }
}
