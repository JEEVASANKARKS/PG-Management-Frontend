import { failure, success } from '@core/http';
import { GatePass, GatePassType, Property, Visitor, VisitorStatus } from '@core/models';
import { applyListQuery } from '../http/list-helper';
import { MockHandlerContext, MockRouteRegistry } from '../http/route-registry';

const GATE_PASS_TYPE_LABELS: Record<GatePassType, string> = {
  late_entry: 'Late entry',
  overnight_out: 'Overnight out',
  guest_stay: 'Guest stay',
};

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

function isVisitorsEnabled(context: MockHandlerContext, property: Property): boolean {
  const workspace = context.db.get('workspaces')[0];
  return Boolean(workspace?.featureCatalog.visitors && property.features.visitors);
}

function resolveEnabledProperties(context: MockHandlerContext): {
  enabled?: Property[];
  enabledNames: string[];
  excludedCount: number;
  error?: { status: number; body: ReturnType<typeof failure> };
} {
  const accessible = scopedProperties(context);
  const enabled = accessible.filter((property) => isVisitorsEnabled(context, property));
  const requestedPropertyId = context.query.propertyId ?? context.query.filters['propertyId'];

  if (requestedPropertyId && requestedPropertyId !== 'all') {
    const target = accessible.find((property) => property.id === requestedPropertyId);
    if (!target || !isVisitorsEnabled(context, target)) {
      return {
        enabledNames: enabled.map((property) => property.name),
        excludedCount: Math.max(0, accessible.length - enabled.length),
        error: { status: 404, body: failure({ code: 'FEATURE_DISABLED', message: 'Visitors & gate pass is disabled for this property.' }) },
      };
    }
    return {
      enabled: [target],
      enabledNames: enabled.map((property) => property.name),
      excludedCount: Math.max(0, accessible.length - enabled.length),
    };
  }

  if (enabled.length === 0) {
    return {
      enabledNames: [],
      excludedCount: accessible.length,
      error: { status: 404, body: failure({ code: 'FEATURE_DISABLED', message: 'Visitors & gate pass is disabled for the current scope.' }) },
    };
  }

  return {
    enabled,
    enabledNames: enabled.map((property) => property.name),
    excludedCount: Math.max(0, accessible.length - enabled.length),
  };
}

export function registerVisitorsHandlers(registry: MockRouteRegistry): void {
  registry.register('GET', '/api/v1/visitors', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role === 'tenant') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Visitor log access is restricted to team roles.' }), status: 403 };
    }

    const scope = resolveEnabledProperties(context);
    if (scope.error || !scope.enabled) return scope.error!;

    const propertyIds = new Set(scope.enabled.map((property) => property.id));
    const propertyMap = new Map(scope.enabled.map((property) => [property.id, property]));
    const tenantMap = new Map(context.db.get('tenants').map((tenant) => [tenant.id, tenant]));

    const rows = context.db.get('visitors')
      .filter((visitor) => propertyIds.has(visitor.propertyId))
      .map((visitor) => ({
        ...visitor,
        propertyName: propertyMap.get(visitor.propertyId)?.name ?? visitor.propertyId,
        tenantName: tenantMap.get(visitor.tenantId)?.fullName ?? visitor.tenantId,
      }));

    const page = applyListQuery(rows, context.query, {
      search: (item) => `${item.name} ${item.phone} ${item.purpose} ${item.tenantName} ${item.propertyName}`,
      filters: {
        status: (item, value) => item.status === value,
        propertyId: (item, value) => item.propertyId === value,
      },
      sorters: {
        name: (left, right) => left.name.localeCompare(right.name),
        status: (left, right) => left.status.localeCompare(right.status),
        expectedAt: (left, right) => (left.expectedAt ?? '').localeCompare(right.expectedAt ?? ''),
      },
    });

    return {
      body: {
        ...success(page.data, page.meta),
        enabledPropertyNames: scope.enabledNames,
        excludedCount: scope.excludedCount,
      } as ReturnType<typeof success>,
      status: 200,
    };
  });

  registry.register('POST', '/api/v1/visitors', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role === 'tenant') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Visitor management access is required.' }), status: 403 };
    }

    const body = isRecord(context.request.body) ? context.request.body : {};
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const tenantId = typeof body['tenantId'] === 'string' ? body['tenantId'] : '';
    const name = typeof body['name'] === 'string' ? body['name'].trim() : '';
    const phone = typeof body['phone'] === 'string' ? body['phone'].trim() : '';
    const purpose = typeof body['purpose'] === 'string' ? body['purpose'].trim() : '';
    const expectedAt = typeof body['expectedAt'] === 'string' && body['expectedAt'].trim()
      ? body['expectedAt'].trim()
      : new Date().toISOString();

    const property = scopedProperties(context).find((item) => item.id === propertyId);
    if (!property || !isVisitorsEnabled(context, property)) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Visitors is disabled or inaccessible for this property.' }), status: 404 };
    }

    const fields: Record<string, string> = {};
    if (!tenantId) fields['tenantId'] = 'Select a resident.';
    if (!name) fields['name'] = 'Visitor name is required.';
    if (!phone || phone.length < 8) fields['phone'] = 'Enter a valid phone number.';
    if (!purpose) fields['purpose'] = 'Purpose of visit is required.';
    if (Object.keys(fields).length > 0) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check visitor details.', fields }), status: 422 };
    }

    const visitor: Visitor = {
      id: `vis_${Date.now().toString(36)}`,
      propertyId,
      tenantId,
      name,
      phone,
      purpose,
      expectedAt,
      status: 'expected',
    };

    context.db.insert('visitors', visitor);
    context.db.insert('auditEvents', {
      id: `audit_vis_${visitor.id}`,
      actorId: user.id,
      action: 'visitor.logged',
      entityRef: { kind: 'property', id: propertyId },
      summary: `Logged visitor ${name} for ${property.name}`,
      at: new Date().toISOString(),
    });

    return { body: success(visitor), status: 201 };
  });

  registry.register('PATCH', '/api/v1/visitors/:visitorId/status', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role === 'tenant') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Visitor management access is required.' }), status: 403 };
    }

    const visitors = context.db.get('visitors');
    const existing = visitors.find((item) => item.id === context.params['visitorId']);
    if (!existing) {
      return { body: failure({ code: 'NOT_FOUND', message: 'Visitor not found.' }), status: 404 };
    }

    const property = scopedProperties(context).find((item) => item.id === existing.propertyId);
    if (!property || !isVisitorsEnabled(context, property)) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Visitors is disabled for this property.' }), status: 404 };
    }

    const body = isRecord(context.request.body) ? context.request.body : {};
    const status = body['status'] as VisitorStatus;
    if (!['expected', 'checked_in', 'checked_out', 'denied'].includes(status)) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid visitor status.', fields: { status: 'Invalid status.' } }), status: 422 };
    }

    const now = new Date().toISOString();
    const updated: Visitor = {
      ...existing,
      status,
      ...(status === 'checked_in' ? { inAt: now } : {}),
      ...(status === 'checked_out' ? { outAt: now } : {}),
    };

    context.db.replace('visitors', visitors.map((item) => (item.id === updated.id ? updated : item)));
    context.db.insert('auditEvents', {
      id: `audit_vis_status_${updated.id}_${Date.now()}`,
      actorId: user.id,
      action: `visitor.${status}`,
      entityRef: { kind: 'property', id: property.id },
      summary: `Marked visitor ${updated.name} as ${status.replace('_', ' ')}`,
      at: now,
    });

    return { body: success(updated), status: 200 };
  });

  registry.register('GET', '/api/v1/gate-passes', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }

    const scope = resolveEnabledProperties(context);
    if (scope.error || !scope.enabled) return scope.error!;

    const propertyIds = new Set(scope.enabled.map((property) => property.id));
    const propertyMap = new Map(scope.enabled.map((property) => [property.id, property]));
    const tenantMap = new Map(context.db.get('tenants').map((tenant) => [tenant.id, tenant]));
    const userMap = new Map(context.db.get('users').map((item) => [item.id, item]));

    let passes = context.db.get('gatePasses').filter((pass) => propertyIds.has(pass.propertyId));
    if (user.role === 'tenant') {
      passes = passes.filter((pass) => pass.tenantId === user.tenantId);
    }

    const rows = passes.map((pass) => ({
      ...pass,
      propertyName: propertyMap.get(pass.propertyId)?.name ?? pass.propertyId,
      tenantName: tenantMap.get(pass.tenantId)?.fullName ?? pass.tenantId,
      typeLabel: GATE_PASS_TYPE_LABELS[pass.type],
      decidedByName: pass.decidedBy ? (userMap.get(pass.decidedBy)?.name ?? pass.decidedBy) : undefined,
    }));

    const page = applyListQuery(rows, context.query, {
      search: (item) => `${item.tenantName} ${item.reason} ${item.typeLabel} ${item.propertyName}`,
      filters: {
        status: (item, value) => item.status === value,
        type: (item, value) => item.type === value,
        propertyId: (item, value) => item.propertyId === value,
      },
      sorters: {
        from: (left, right) => right.from.localeCompare(left.from),
        status: (left, right) => left.status.localeCompare(right.status),
      },
    });

    return {
      body: {
        ...success(page.data, page.meta),
        enabledPropertyNames: scope.enabledNames,
        excludedCount: scope.excludedCount,
      } as ReturnType<typeof success>,
      status: 200,
    };
  });

  registry.register('POST', '/api/v1/gate-passes', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'tenant' || !user.tenantId) {
      return { body: failure({ code: 'FORBIDDEN', message: 'Only tenants can request gate passes.' }), status: 403 };
    }

    const tenant = context.db.get('tenants').find((item) => item.id === user.tenantId);
    const property = tenant ? context.db.get('properties').find((item) => item.id === tenant.propertyId) : undefined;
    if (!tenant || !property || !isVisitorsEnabled(context, property)) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Gate passes are disabled for your property.' }), status: 404 };
    }

    const body = isRecord(context.request.body) ? context.request.body : {};
    const type = body['type'] as GatePassType;
    const from = typeof body['from'] === 'string' ? body['from'].trim() : '';
    const to = typeof body['to'] === 'string' ? body['to'].trim() : '';
    const reason = typeof body['reason'] === 'string' ? body['reason'].trim() : '';

    const fields: Record<string, string> = {};
    if (!['late_entry', 'overnight_out', 'guest_stay'].includes(type)) fields['type'] = 'Select a gate pass type.';
    if (!from) fields['from'] = 'Start date/time is required.';
    if (!to) fields['to'] = 'Return date/time is required.';
    if (from && to && to < from) fields['to'] = 'Return date must be on or after start date.';
    if (!reason) fields['reason'] = 'Reason is required.';
    if (Object.keys(fields).length > 0) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check gate pass details.', fields }), status: 422 };
    }

    const pass: GatePass = {
      id: `pass_${Date.now().toString(36)}`,
      propertyId: property.id,
      tenantId: tenant.id,
      type,
      from,
      to,
      reason,
      status: 'pending',
    };
    const now = new Date().toISOString();
    context.db.insert('gatePasses', pass);
    context.db.insert('auditEvents', {
      id: `audit_pass_${pass.id}`,
      actorId: user.id,
      action: 'gatepass.requested',
      entityRef: { kind: 'gate_pass', id: pass.id },
      summary: `${tenant.fullName} requested ${GATE_PASS_TYPE_LABELS[type]}`,
      at: now,
    });

    const managers = context.db.get('users').filter(
      (candidate) => candidate.role === 'manager' && candidate.assignedPropertyIds?.includes(property.id),
    );
    managers.forEach((manager) => {
      context.db.insert('notifications', {
        id: `notif_gp_${pass.id}_${manager.id}`,
        recipientUserId: manager.id,
        type: 'gatepass.requested',
        title: 'New gate pass request',
        body: `${tenant.fullName} requested ${GATE_PASS_TYPE_LABELS[type]} (${property.name}).`,
        entityRef: { kind: 'gate_pass', id: pass.id },
        createdAt: now,
      });
    });

    return { body: success(pass), status: 201 };
  });

  registry.register('PATCH', '/api/v1/gate-passes/:passId/decide', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role === 'tenant') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Only managers or admins can decide gate passes.' }), status: 403 };
    }

    const passes = context.db.get('gatePasses');
    const existing = passes.find((item) => item.id === context.params['passId']);
    if (!existing) {
      return { body: failure({ code: 'NOT_FOUND', message: 'Gate pass not found.' }), status: 404 };
    }

    const property = scopedProperties(context).find((item) => item.id === existing.propertyId);
    if (!property || !isVisitorsEnabled(context, property)) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Gate passes are disabled for this property.' }), status: 404 };
    }
    if (existing.status !== 'pending') {
      return { body: failure({ code: 'CONFLICT', message: 'Only pending gate passes can be decided.' }), status: 409 };
    }

    const body = isRecord(context.request.body) ? context.request.body : {};
    const decision = body['decision'];
    if (decision !== 'approved' && decision !== 'rejected') {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Choose approved or rejected.', fields: { decision: 'Invalid decision.' } }), status: 422 };
    }

    const now = new Date().toISOString();
    const updated: GatePass = {
      ...existing,
      status: decision,
      decidedBy: user.id,
    };
    context.db.replace('gatePasses', passes.map((item) => (item.id === updated.id ? updated : item)));
    context.db.insert('auditEvents', {
      id: `audit_gp_decide_${updated.id}_${Date.now()}`,
      actorId: user.id,
      action: `gatepass.${decision}`,
      entityRef: { kind: 'gate_pass', id: updated.id },
      summary: `${decision === 'approved' ? 'Approved' : 'Rejected'} gate pass ${updated.id}`,
      at: now,
    });

    const tenantUser = context.db.get('users').find((item) => item.tenantId === updated.tenantId);
    if (tenantUser) {
      context.db.insert('notifications', {
        id: `notif_gp_decide_${updated.id}_${Date.now()}`,
        recipientUserId: tenantUser.id,
        type: 'gatepass.decided',
        title: `Gate pass ${decision}`,
        body: `Your ${GATE_PASS_TYPE_LABELS[updated.type].toLowerCase()} request was ${decision}.`,
        entityRef: { kind: 'gate_pass', id: updated.id },
        createdAt: now,
      });
    }

    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/gate-passes/:passId/cancel', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'tenant' || !user.tenantId) {
      return { body: failure({ code: 'FORBIDDEN', message: 'Tenant access is required.' }), status: 403 };
    }

    const passes = context.db.get('gatePasses');
    const existing = passes.find((item) => item.id === context.params['passId']);
    if (!existing) {
      return { body: failure({ code: 'NOT_FOUND', message: 'Gate pass not found.' }), status: 404 };
    }
    if (existing.tenantId !== user.tenantId) {
      return { body: failure({ code: 'FORBIDDEN', message: 'You can cancel only your own gate passes.' }), status: 403 };
    }

    const property = context.db.get('properties').find((item) => item.id === existing.propertyId);
    if (!property || !isVisitorsEnabled(context, property)) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Gate passes are disabled for your property.' }), status: 404 };
    }
    if (existing.status !== 'pending') {
      return { body: failure({ code: 'CONFLICT', message: 'Only pending gate passes can be cancelled.' }), status: 409 };
    }

    const updated: GatePass = { ...existing, status: 'cancelled' };
    context.db.replace('gatePasses', passes.map((item) => (item.id === updated.id ? updated : item)));
    return { body: success(updated), status: 200 };
  });
}
