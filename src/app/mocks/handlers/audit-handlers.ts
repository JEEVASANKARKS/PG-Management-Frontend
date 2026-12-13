import { failure, success } from '@core/http';
import { AuditEvent, Property } from '@core/models';
import { relativeTime } from '@core/utils';
import { applyListQuery } from '../http/list-helper';
import { MockHandlerContext, MockRouteRegistry } from '../http/route-registry';

function isAuditEnabled(context: MockHandlerContext, property: Property): boolean {
  const workspace = context.db.get('workspaces')[0];
  return Boolean(workspace?.featureCatalog.audit && property.features.audit);
}

function eventPropertyId(context: MockHandlerContext, event: AuditEvent): string | undefined {
  const { kind, id } = event.entityRef;
  if (kind === 'property') return id;
  if (kind === 'tenant') return context.db.get('tenants').find((item) => item.id === id)?.propertyId;
  if (kind === 'bill') return context.db.get('bills').find((item) => item.id === id)?.propertyId;
  if (kind === 'complaint') return context.db.get('complaints').find((item) => item.id === id)?.propertyId;
  if (kind === 'change_request') return context.db.get('changeRequests').find((item) => item.id === id)?.propertyId;
  if (kind === 'allocation') return context.db.get('allocations').find((item) => item.id === id)?.propertyId;
  if (kind === 'gate_pass') return context.db.get('gatePasses').find((item) => item.id === id)?.propertyId;
  if (kind === 'expense') return context.db.get('expenses').find((item) => item.id === id)?.propertyId;
  return undefined;
}

function eventTone(action: string): 'neutral' | 'brand' | 'success' | 'warning' | 'danger' {
  if (action.includes('approved') || action.includes('paid') || action.includes('verified')) return 'success';
  if (action.includes('rejected') || action.includes('void') || action.includes('denied')) return 'danger';
  if (action.includes('request') || action.includes('warning')) return 'warning';
  if (action.includes('payment') || action.includes('allocation') || action.includes('published')) return 'brand';
  return 'neutral';
}

export function registerAuditHandlers(registry: MockRouteRegistry): void {
  registry.register('GET', '/api/v1/audit', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'admin') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required for audit logs.' }), status: 403 };
    }

    const allProperties = context.db.get('properties');
    const enabled = allProperties.filter((property) => isAuditEnabled(context, property));
    const requestedPropertyId = context.query.propertyId ?? context.query.filters['propertyId'];

    let targetProperties = enabled;
    let resolvedPropertyId = 'all';
    if (requestedPropertyId && requestedPropertyId !== 'all') {
      const target = allProperties.find((property) => property.id === requestedPropertyId);
      if (!target || !isAuditEnabled(context, target)) {
        return { body: failure({ code: 'FEATURE_DISABLED', message: 'Audit is disabled for this property.' }), status: 404 };
      }
      targetProperties = [target];
      resolvedPropertyId = target.id;
    } else if (enabled.length === 0) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Audit is disabled for the current scope.' }), status: 404 };
    }

    const targetIds = new Set(targetProperties.map((property) => property.id));
    const userMap = new Map(context.db.get('users').map((item) => [item.id, item]));
    const now = new Date();

    const scopedEvents = context.db.get('auditEvents')
      .filter((event) => {
        const propId = eventPropertyId(context, event);
        if (propId) return targetIds.has(propId);
        return resolvedPropertyId === 'all';
      })
      .sort((left, right) => right.at.localeCompare(left.at))
      .map((event) => {
        const actor = userMap.get(event.actorId);
        return {
          ...event,
          actorName: actor?.name ?? event.actorId,
          actorRole: actor?.role ?? 'system',
          entityKind: event.entityRef.kind,
          entityId: event.entityRef.id,
          relativeAt: relativeTime(event.at, now),
          tone: eventTone(event.action),
        };
      });

    const page = applyListQuery(scopedEvents, context.query, {
      search: (item) => `${item.summary} ${item.action} ${item.actorName} ${item.entityKind} ${item.entityId}`,
      filters: {
        actorId: (item, value) => item.actorId === value,
        entityKind: (item, value) => item.entityKind === value,
      },
    });

    const actors = Array.from(
      new Map(scopedEvents.map((item) => [item.actorId, { id: item.actorId, name: item.actorName }])).values(),
    ).sort((left, right) => left.name.localeCompare(right.name));
    const entityKinds = Array.from(new Set(scopedEvents.map((item) => item.entityKind))).sort();

    return {
      body: {
        ...success(page.data, page.meta),
        actors,
        entityKinds,
        enabledPropertyNames: enabled.map((property) => property.name),
        excludedCount: Math.max(0, allProperties.length - enabled.length),
      } as ReturnType<typeof success>,
      status: 200,
    };
  });
}
