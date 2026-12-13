import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';

import { ApiResponse, ListMeta, ListQuery, buildListParams } from '@core/http';
import { AuditActorOption, AuditListItem } from '../models/audit.model';

export interface AuditListResult {
  data: AuditListItem[];
  meta?: ListMeta;
  actors: AuditActorOption[];
  entityKinds: string[];
  enabledPropertyNames: string[];
  excludedCount: number;
}

@Injectable({ providedIn: 'root' })
export class AuditApi {
  private readonly http = inject(HttpClient);

  list(query: Partial<ListQuery>): Observable<AuditListResult> {
    const params = buildListParams(query);
    return this.http
      .get<
        ApiResponse<AuditListItem[]> & {
          actors?: AuditActorOption[];
          entityKinds?: string[];
          enabledPropertyNames?: string[];
          excludedCount?: number;
        }
      >('/api/v1/audit', { params })
      .pipe(
        map((response) => ({
          data: response.data,
          meta: response.meta,
          actors: response.actors ?? [],
          entityKinds: response.entityKinds ?? [],
          enabledPropertyNames: response.enabledPropertyNames ?? [],
          excludedCount: response.excludedCount ?? 0,
        })),
      );
  }
}
