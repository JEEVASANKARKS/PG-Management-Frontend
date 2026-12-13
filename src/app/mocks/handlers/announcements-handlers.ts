import { failure, success } from '@core/http';
import { Announcement, Property } from '@core/models';
import { applyListQuery } from '../http/list-helper';
import { MockHandlerContext, MockRouteRegistry } from '../http/route-registry';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function scopedProperties(context: MockHandlerContext): Property[] {
  const user = context.currentUser;
  if (!user) return [];
  if (user.role === 'admin') return context.db.get('properties');
  if (user.role === 'manager') {
    return context.db.get('properties').filter((property) => user.assignedPropertyIds?.includes(property.id));
  }
  const tenant = user.tenantId
    ? context.db.get('tenants').find((item) => item.id === user.tenantId)
    : undefined;
  return tenant ? context.db.get('properties').filter((property) => property.id === tenant.propertyId) : [];
}

function isAnnouncementsEnabled(context: MockHandlerContext, property: Property): boolean {
  const workspace = context.db.get('workspaces')[0];
  return Boolean(workspace?.featureCatalog.announcements && property.features.announcements);
}

function validateAnnouncementBody(
  context: MockHandlerContext,
  body: Record<string, unknown>,
  accessible: Property[],
): {
  value?: { title: string; body: string; propertyIds: string[]; pinned: boolean; expiresAt?: string };
  error?: { status: number; body: ReturnType<typeof failure> };
} {
  const title = typeof body['title'] === 'string' ? body['title'].trim() : '';
  const text = typeof body['body'] === 'string' ? body['body'].trim() : '';
  const pinned = Boolean(body['pinned']);
  const expiresAtRaw = typeof body['expiresAt'] === 'string' ? body['expiresAt'].trim() : '';
  const propertyIds = Array.isArray(body['propertyIds'])
    ? body['propertyIds'].filter((item): item is string => typeof item === 'string' && item.length > 0)
    : [];

  const fields: Record<string, string> = {};
  if (!title) fields['title'] = 'Title is required.';
  if (!text) fields['body'] = 'Announcement message is required.';
  if (propertyIds.length === 0) fields['propertyIds'] = 'Select at least one property.';
  if (Object.keys(fields).length > 0) {
    return { error: { status: 422, body: failure({ code: 'VALIDATION_FAILED', message: 'Check announcement fields.', fields }) } };
  }

  const allProperties = context.db.get('properties');
  for (const propId of propertyIds) {
    const inAll = allProperties.find((item) => item.id === propId);
    if (!inAll) {
      return { error: { status: 404, body: failure({ code: 'NOT_FOUND', message: 'Selected property not found.' }) } };
    }
    if (!accessible.some((item) => item.id === propId)) {
      return { error: { status: 403, body: failure({ code: 'FORBIDDEN', message: 'You can only publish to your assigned properties.' }) } };
    }
    if (!isAnnouncementsEnabled(context, inAll)) {
      return { error: { status: 404, body: failure({ code: 'FEATURE_DISABLED', message: `Announcements is disabled for ${inAll.name}.` }) } };
    }
  }

  return {
    value: {
      title,
      body: text,
      propertyIds,
      pinned,
      ...(expiresAtRaw ? { expiresAt: expiresAtRaw } : {}),
    },
  };
}

export function registerAnnouncementsHandlers(registry: MockRouteRegistry): void {
  registry.register('GET', '/api/v1/announcements', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }

    const accessible = scopedProperties(context);
    const enabled = accessible.filter((property) => isAnnouncementsEnabled(context, property));
    const requestedPropertyId = context.query.propertyId ?? context.query.filters['propertyId'];

    let targetProperties = enabled;
    if (requestedPropertyId && requestedPropertyId !== 'all') {
      const target = accessible.find((property) => property.id === requestedPropertyId);
      if (!target || !isAnnouncementsEnabled(context, target)) {
        return { body: failure({ code: 'FEATURE_DISABLED', message: 'Announcements is disabled for this property.' }), status: 404 };
      }
      targetProperties = [target];
    } else if (enabled.length === 0) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Announcements is disabled for the current scope.' }), status: 404 };
    }

    const targetIds = new Set(targetProperties.map((property) => property.id));
    const propertyMap = new Map(context.db.get('properties').map((property) => [property.id, property]));
    const userMap = new Map(context.db.get('users').map((item) => [item.id, item]));
    const todayDate = new Date().toISOString().slice(0, 10);

    let items = context.db.get('announcements').filter((item) =>
      item.propertyIds.some((propId) => targetIds.has(propId)),
    );
    if (user.role === 'tenant') {
      items = items.filter((item) => !item.expiresAt || item.expiresAt.slice(0, 10) >= todayDate);
    }

    const enriched = items
      .map((item) => ({
        ...item,
        propertyNames: item.propertyIds.map((id) => propertyMap.get(id)?.name ?? id),
        authorName: userMap.get(item.authorId)?.name ?? item.authorId,
        isExpired: Boolean(item.expiresAt && item.expiresAt.slice(0, 10) < todayDate),
      }))
      .sort((left, right) => Number(right.pinned) - Number(left.pinned) || right.publishedAt.localeCompare(left.publishedAt));

    const page = applyListQuery(enriched, context.query, {
      search: (item) => `${item.title} ${item.body} ${item.propertyNames.join(' ')} ${item.authorName}`,
      filters: {
        pinned: (item, value) => String(item.pinned) === value,
        status: (item, value) => (value === 'expired' ? item.isExpired : !item.isExpired),
      },
    });

    return {
      body: {
        ...success(page.data, page.meta),
        enabledPropertyNames: enabled.map((property) => property.name),
        excludedCount: Math.max(0, accessible.length - enabled.length),
      } as ReturnType<typeof success>,
      status: 200,
    };
  });

  registry.register('POST', '/api/v1/announcements', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role === 'tenant') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Only admins and managers can publish announcements.' }), status: 403 };
    }

    const accessible = scopedProperties(context);
    const body = isRecord(context.request.body) ? context.request.body : {};
    const validated = validateAnnouncementBody(context, body, accessible);
    if (validated.error || !validated.value) return validated.error!;

    const now = new Date().toISOString();
    const created: Announcement = {
      id: `ann_${Date.now().toString(36)}`,
      title: validated.value.title,
      body: validated.value.body,
      propertyIds: validated.value.propertyIds,
      pinned: validated.value.pinned,
      ...(validated.value.expiresAt ? { expiresAt: validated.value.expiresAt } : {}),
      publishedAt: now,
      authorId: user.id,
    };

    context.db.insert('announcements', created);
    context.db.insert('auditEvents', {
      id: `audit_${created.id}`,
      actorId: user.id,
      action: 'announcement.published',
      entityRef: { kind: 'announcement', id: created.id },
      summary: `Published announcement "${created.title}"`,
      at: now,
    });

    const targetSet = new Set(created.propertyIds);
    const tenantIds = new Set(
      context.db.get('tenants')
        .filter((tenant) => targetSet.has(tenant.propertyId) && tenant.status !== 'checked_out')
        .map((tenant) => tenant.id),
    );
    const recipients = context.db.get('users').filter((candidate) => {
      if (candidate.id === user.id) return false;
      if (candidate.role === 'tenant' && candidate.tenantId) return tenantIds.has(candidate.tenantId);
      if (candidate.role === 'manager') return Boolean(candidate.assignedPropertyIds?.some((id) => targetSet.has(id)));
      return false;
    });
    recipients.forEach((recipient) => {
      context.db.insert('notifications', {
        id: `notif_${created.id}_${recipient.id}`,
        recipientUserId: recipient.id,
        type: 'announcement.published',
        title: created.title,
        body: created.body.slice(0, 120),
        entityRef: { kind: 'announcement', id: created.id },
        createdAt: now,
      });
    });

    return { body: success(created), status: 201 };
  });

  registry.register('PATCH', '/api/v1/announcements/:id', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role === 'tenant') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Only admins and managers can edit announcements.' }), status: 403 };
    }

    const announcements = context.db.get('announcements');
    const existing = announcements.find((item) => item.id === context.params['id']);
    if (!existing) {
      return { body: failure({ code: 'NOT_FOUND', message: 'Announcement not found.' }), status: 404 };
    }

    const accessible = scopedProperties(context);
    const accessibleIds = new Set(accessible.map((property) => property.id));
    if (user.role === 'manager' && !existing.propertyIds.every((id) => accessibleIds.has(id))) {
      return { body: failure({ code: 'FORBIDDEN', message: 'You can only edit announcements for your assigned properties.' }), status: 403 };
    }

    const body = isRecord(context.request.body) ? context.request.body : {};
    const validated = validateAnnouncementBody(context, body, accessible);
    if (validated.error || !validated.value) return validated.error!;

    const updated: Announcement = {
      ...existing,
      title: validated.value.title,
      body: validated.value.body,
      propertyIds: validated.value.propertyIds,
      pinned: validated.value.pinned,
      expiresAt: validated.value.expiresAt,
    };

    context.db.replace('announcements', announcements.map((item) => (item.id === updated.id ? updated : item)));
    context.db.insert('auditEvents', {
      id: `audit_upd_${updated.id}_${Date.now()}`,
      actorId: user.id,
      action: 'announcement.updated',
      entityRef: { kind: 'announcement', id: updated.id },
      summary: `Updated announcement "${updated.title}"`,
      at: new Date().toISOString(),
    });

    return { body: success(updated), status: 200 };
  });
}
