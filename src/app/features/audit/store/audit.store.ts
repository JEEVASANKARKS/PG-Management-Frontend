import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { DEFAULT_LIST_QUERY, ListQuery } from '@core/http';
import { UiTimelineItem } from '@shared/ui';
import { AuditApi } from '../api/audit.api';
import { AuditActorOption, AuditListItem } from '../models/audit.model';

interface AuditState {
  items: AuditListItem[];
  total: number;
  query: ListQuery;
  actors: AuditActorOption[];
  entityKinds: string[];
  enabledPropertyNames: string[];
  excludedCount: number;
  loading: boolean;
  error: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuditStore {
  private readonly api = inject(AuditApi);
  private reqCounter = 0;

  private readonly state = signal<AuditState>({
    items: [],
    total: 0,
    query: { ...DEFAULT_LIST_QUERY, pageSize: 10 },
    actors: [],
    entityKinds: [],
    enabledPropertyNames: [],
    excludedCount: 0,
    loading: false,
    error: null,
  });

  readonly items = computed(() => this.state().items);
  readonly total = computed(() => this.state().total);
  readonly query = computed(() => this.state().query);
  readonly actors = computed(() => this.state().actors);
  readonly entityKinds = computed(() => this.state().entityKinds);
  readonly enabledPropertyNames = computed(() => this.state().enabledPropertyNames);
  readonly excludedCount = computed(() => this.state().excludedCount);
  readonly loading = computed(() => this.state().loading);
  readonly error = computed(() => this.state().error);

  readonly timelineItems = computed<UiTimelineItem[]>(() =>
    this.state().items.map((item) => ({
      at: `${item.at.slice(0, 10)} · ${item.relativeAt}`,
      title: `${item.actorName} — ${item.summary}`,
      detail: `${item.action} · ${item.entityKind} (${item.entityId})`,
      tone: item.tone,
    })),
  );

  async load(query: Partial<ListQuery> = {}): Promise<void> {
    const reqId = ++this.reqCounter;
    const nextQuery: ListQuery = {
      ...this.state().query,
      ...query,
      filters: query.filters !== undefined ? query.filters : this.state().query.filters,
    };
    this.state.update((current) => ({ ...current, loading: true, error: null, query: nextQuery }));
    try {
      const result = await firstValueFrom(this.api.list(nextQuery));
      if (reqId !== this.reqCounter) return;
      this.state.update((current) => ({
        ...current,
        items: result.data,
        total: result.meta?.total ?? result.data.length,
        actors: result.actors,
        entityKinds: result.entityKinds,
        enabledPropertyNames: result.enabledPropertyNames,
        excludedCount: result.excludedCount,
        loading: false,
      }));
    } catch {
      if (reqId !== this.reqCounter) return;
      this.state.update((current) => ({
        ...current,
        items: [],
        loading: false,
        error: 'Could not load audit trail.',
      }));
    }
  }
}
