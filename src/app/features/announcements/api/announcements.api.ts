import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery, buildListParams } from '@core/http';
import { Announcement } from '@core/models';
import { AnnouncementFormValue, AnnouncementListItem } from '../models/announcements.model';

export interface ScopedAnnouncementsResult {
  data: AnnouncementListItem[];
  meta?: ListMeta;
  enabledPropertyNames: string[];
  excludedCount: number;
}

@Injectable({ providedIn: 'root' })
export class AnnouncementsApi {
  private readonly http = inject(HttpClient);

  list(query: Partial<ListQuery>): Observable<ScopedAnnouncementsResult> {
    const params = buildListParams(query);
    return this.http
      .get<ApiResponse<AnnouncementListItem[]> & { enabledPropertyNames?: string[]; excludedCount?: number }>('/api/v1/announcements', { params })
      .pipe(
        map((response) => ({
          data: response.data,
          meta: response.meta,
          enabledPropertyNames: response.enabledPropertyNames ?? [],
          excludedCount: response.excludedCount ?? 0,
        })),
      );
  }

  create(value: AnnouncementFormValue): Observable<Announcement> {
    return this.http
      .post<ApiResponse<Announcement>>('/api/v1/announcements', value)
      .pipe(map((response) => response.data));
  }

  update(id: string, value: AnnouncementFormValue): Observable<Announcement> {
    return this.http
      .patch<ApiResponse<Announcement>>(`/api/v1/announcements/${id}`, value)
      .pipe(map((response) => response.data));
  }
}
