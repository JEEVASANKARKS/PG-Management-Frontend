import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery } from '@core/http';
import { Notification } from '@core/models';

@Injectable({ providedIn: 'root' })
export class NotificationsApi {
  private readonly http = inject(HttpClient);

  list(query: ListQuery): Observable<{ data: Notification[]; meta?: ListMeta }> {
    let params = new HttpParams().set('page', String(query.page)).set('pageSize', String(query.pageSize)).set('latency', '0');
    if (query.q) params = params.set('q', query.q);
    Object.entries(query.filters).forEach(([key, value]) => params = params.set(`filter.${key}`, value));
    return this.http.get<ApiResponse<Notification[]>>('/api/v1/notifications', { params })
      .pipe(map((response) => ({ data: response.data, meta: response.meta })));
  }

  latest(limit = 10): Observable<Notification[]> {
    return this.http.get<ApiResponse<Notification[]>>('/api/v1/notifications', { params: { latency: '0', pageSize: String(limit), 'filter.unread': 'false' } })
      .pipe(map((response) => response.data));
  }

  markRead(id: string): Observable<Notification> {
    return this.http.patch<ApiResponse<Notification>>(`/api/v1/notifications/${id}/read`, {}, { params: { latency: '0' } })
      .pipe(map((response) => response.data));
  }

  markAllRead(): Observable<void> {
    return this.http.post<ApiResponse<{ count: number }>>('/api/v1/notifications/read-all', {}, { params: { latency: '0' } })
      .pipe(map(() => undefined));
  }
}
