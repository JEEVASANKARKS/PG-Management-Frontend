import { HttpRequest } from '@angular/common/http';

import { ApiResponse, failure, success } from '@core/http';
import { Allocation, Bed, Bill, BillLine, BillStatus, ChangeRequest, Complaint, ElectricityEntry, FeatureKey, Floor, Inclusion, KycDocument, Package, Payment, Period, Property, Room, Tenant } from '@core/models';
import { MockRouteRegistry, MockHandlerContext } from './route-registry';
import { applyListQuery } from './list-helper';
import { formatInr } from '@core/utils';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function requiredUser(context: MockHandlerContext) {
  return context.currentUser ?? null;
}

function scopedProperties(context: MockHandlerContext) {
  const user = context.currentUser;
  if (!user) return [];
  if (user.role === 'admin') return context.db.get('properties');
  if (user.role === 'manager') return context.db.get('properties').filter((property) => user.assignedPropertyIds?.includes(property.id));
  const tenant = user.tenantId ? context.db.get('tenants').find((candidate) => candidate.id === user.tenantId) : undefined;
  return tenant ? context.db.get('properties').filter((property) => property.id === tenant.propertyId) : [];
}

function loginCredentials(request: HttpRequest<unknown>): { userId?: string; email?: string; password?: string } {
  if (!isRecord(request.body)) return {};
  return {
    userId: typeof request.body['userId'] === 'string' ? request.body['userId'] : undefined,
    email: typeof request.body['email'] === 'string' ? request.body['email'] : undefined,
    password: typeof request.body['password'] === 'string' ? request.body['password'] : undefined,
  };
}

function propertyForm(request: HttpRequest<unknown>): Record<string, unknown> {
  return isRecord(request.body) ? request.body : {};
}

function buildProperty(context: MockHandlerContext, property: Property) {
  const floors = context.db.get('floors').filter((floor) => floor.propertyId === property.id).length;
  const rooms = context.db.get('rooms').filter((room) => room.propertyId === property.id).length;
  const beds = context.db.get('beds').filter((bed) => bed.propertyId === property.id);
  const occupied = beds.filter((bed) => bed.status === 'occupied').length;
  return {
    ...property,
    city: property.address.city,
    floors,
    rooms,
    beds: beds.length,
    occupancyPercent: beds.length === 0 ? 0 : Math.round((occupied / beds.length) * 100),
    managerNames: context.db.get('users')
      .filter((user) => property.managerIds.includes(user.id))
      .map((user) => user.name),
  };
}

export function registerCoreHandlers(registry: MockRouteRegistry): void {
  registry.register('GET', '/api/v1/properties', (context) => {
    const properties = scopedProperties(context);
    if (!context.currentUser) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const page = applyListQuery(properties, context.query, {
      search: (property) => `${property.name} ${property.code} ${property.address.city}`,
      propertyId: (property) => property.id,
      filters: {
        status: (property, value) => property.status === value,
        type: (property, value) => property.type === value,
        city: (property, value) => property.address.city === value,
        feature: (property, value) => property.features[value as keyof typeof property.features] === true,
      },
      sorters: {
        name: (left, right) => left.name.localeCompare(right.name),
        city: (left, right) => left.address.city.localeCompare(right.address.city),
        status: (left, right) => left.status.localeCompare(right.status),
      },
    });
    return { body: success(page.data.map((property) => buildProperty(context, property)), page.meta), status: 200 };
  });

  registry.register('GET', '/api/v1/properties/:propertyId', (context) => {
    const property = scopedProperties(context).find((candidate) => candidate.id === context.params['propertyId']);
    return property ? { body: success(buildProperty(context, property)), status: 200 } : { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };
  });

  registry.register('POST', '/api/v1/properties', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = propertyForm(context.request);
    const name = typeof body['name'] === 'string' ? body['name'].trim() : '';
    const code = typeof body['code'] === 'string' ? body['code'].trim().toUpperCase() : '';
    const fields: Record<string, string> = {};
    if (!name) fields['name'] = 'Property name is required.';
    if (code.length < 2) fields['code'] = 'Use a valid property code.';
    if (context.db.get('properties').some((property) => property.code.toLowerCase() === code.toLowerCase())) fields['code'] = 'Property code already exists.';
    if (Object.keys(fields).length) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the property fields.', fields }), status: 422 };
    const property: Property = {
      id: `prop_${code.toLowerCase()}_${Date.now().toString(36)}`,
      name,
      code,
      type: body['type'] === 'men' || body['type'] === 'women' ? body['type'] : 'co_ed',
      address: {
        line1: typeof body['line1'] === 'string' ? body['line1'] : '',
        city: typeof body['city'] === 'string' ? body['city'] : '',
        state: typeof body['state'] === 'string' ? body['state'] : '',
        pincode: typeof body['pincode'] === 'string' ? body['pincode'] : '',
      },
      status: body['status'] === 'draft' || body['status'] === 'inactive' ? body['status'] : 'active',
      managerIds: [],
      features: { mess: false, visitors: false, announcements: false, expenses: false, reports: false, audit: false },
      billing: {
        gstEnabled: body['gstEnabled'] === true,
        gstRatePercent: typeof body['gstRatePercent'] === 'number' ? body['gstRatePercent'] : 0,
        gstMode: body['gstMode'] === 'included' ? 'included' : 'additional',
      },
    };
    context.db.insert('properties', property);
    return { body: success(buildProperty(context, property)), status: 201 };
  });

  registry.register('PATCH', '/api/v1/properties/:propertyId', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const properties = context.db.get('properties');
    const existing = properties.find((property) => property.id === context.params['propertyId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };
    const body = propertyForm(context.request);
    const code = typeof body['code'] === 'string' ? body['code'].trim().toUpperCase() : existing.code;
    if (properties.some((property) => property.id !== existing.id && property.code.toLowerCase() === code.toLowerCase())) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the property fields.', fields: { code: 'Property code already exists.' } }), status: 422 };
    }
    const updated: Property = {
      ...existing,
      name: typeof body['name'] === 'string' ? body['name'].trim() : existing.name,
      code,
      type: body['type'] === 'men' || body['type'] === 'women' ? body['type'] : body['type'] === 'co_ed' ? 'co_ed' : existing.type,
      address: {
        line1: typeof body['line1'] === 'string' ? body['line1'] : existing.address.line1,
        city: typeof body['city'] === 'string' ? body['city'] : existing.address.city,
        state: typeof body['state'] === 'string' ? body['state'] : existing.address.state,
        pincode: typeof body['pincode'] === 'string' ? body['pincode'] : existing.address.pincode,
      },
      status: body['status'] === 'draft' || body['status'] === 'inactive' || body['status'] === 'active' ? body['status'] : existing.status,
      billing: {
        gstEnabled: typeof body['gstEnabled'] === 'boolean' ? body['gstEnabled'] : existing.billing.gstEnabled,
        gstRatePercent: typeof body['gstRatePercent'] === 'number' ? body['gstRatePercent'] : existing.billing.gstRatePercent,
        gstMode: body['gstMode'] === 'included' || body['gstMode'] === 'additional' ? body['gstMode'] : existing.billing.gstMode,
      },
    };
    context.db.replace('properties', properties.map((property) => property.id === updated.id ? updated : property));
    return { body: success(buildProperty(context, updated)), status: 200 };
  });

  registry.register('PATCH', '/api/v1/properties/:propertyId/status', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const status = typeof context.request.body === 'object' && context.request.body !== null
      ? (context.request.body as Record<string, unknown>)['status']
      : undefined;
    if (status !== 'draft' && status !== 'active' && status !== 'inactive') {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid property status.', fields: { status: 'Use draft, active or inactive.' } }), status: 422 };
    }
    const properties = context.db.get('properties');
    const existing = properties.find((property) => property.id === context.params['propertyId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };
    const updated: Property = { ...existing, status };
    context.db.replace('properties', properties.map((property) => property.id === updated.id ? updated : property));
    return { body: success(buildProperty(context, updated)), status: 200 };
  });

  registry.register('GET', '/api/v1/users/managers', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const managers = context.db.get('users')
      .filter((candidate) => candidate.role === 'manager')
      .map((candidate) => ({ id: candidate.id, name: candidate.name, email: candidate.email }));
    return { body: success(managers), status: 200 };
  });

  registry.register('PATCH', '/api/v1/properties/:propertyId/features/:feature', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const feature = context.params['feature'] as FeatureKey;
    const workspace = context.db.get('workspaces')[0];
    const properties = context.db.get('properties');
    const existing = properties.find((property) => property.id === context.params['propertyId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };
    if (!['mess', 'visitors', 'announcements', 'expenses', 'reports', 'audit'].includes(feature)) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid feature.', fields: { feature: 'Unknown feature.' } }), status: 422 };
    }
    if (!workspace?.featureCatalog[feature]) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Enable this feature in workspace settings first.' }), status: 409 };
    }
    const enabled = isRecord(context.request.body) && context.request.body['enabled'] === true;
    const updated: Property = { ...existing, features: { ...existing.features, [feature]: enabled } };
    context.db.replace('properties', properties.map((property) => property.id === updated.id ? updated : property));

    const recipients = new Set<string>(existing.managerIds);
    context.db.get('tenants')
      .filter((tenant) => tenant.propertyId === existing.id)
      .forEach((tenant) => context.db.get('users').filter((candidate) => candidate.tenantId === tenant.id).forEach((candidate) => recipients.add(candidate.id)));
    const now = new Date().toISOString();
    const notifications = [...recipients].map((recipientUserId, index) => ({
      id: `notif_feature_${existing.id}_${feature}_${Date.now()}_${index}`,
      recipientUserId,
      type: 'property.feature_changed',
      title: `${feature[0].toUpperCase()}${feature.slice(1)} ${enabled ? 'enabled' : 'disabled'}`,
      body: `${existing.name}: ${feature} was ${enabled ? 'enabled' : 'disabled'}.`,
      entityRef: { kind: 'property', id: existing.id },
      createdAt: now,
    }));
    notifications.forEach((notification) => context.db.insert('notifications', notification));
    return { body: success(buildProperty(context, updated)), status: 200 };
  });

  registry.register('POST', '/api/v1/properties/:propertyId/managers', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const managerId = isRecord(context.request.body) && typeof context.request.body['managerId'] === 'string' ? context.request.body['managerId'] : '';
    const manager = context.db.get('users').find((candidate) => candidate.id === managerId && candidate.role === 'manager');
    const properties = context.db.get('properties');
    const existing = properties.find((property) => property.id === context.params['propertyId']);
    if (!manager) return { body: failure({ code: 'NOT_FOUND', message: 'Manager not found.' }), status: 404 };
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };
    if (existing.managerIds.includes(managerId)) return { body: success(buildProperty(context, existing)), status: 200 };
    const updated: Property = { ...existing, managerIds: [...existing.managerIds, managerId] };
    context.db.replace('properties', properties.map((property) => property.id === updated.id ? updated : property));
    context.db.batchApply((collections) => {
      collections.users = collections.users.map((candidate) => candidate.id === managerId
        ? { ...candidate, assignedPropertyIds: [...new Set([...(candidate.assignedPropertyIds ?? []), updated.id])] }
        : candidate);
    });
    return { body: success(buildProperty(context, updated)), status: 200 };
  });

  registry.register('DELETE', '/api/v1/properties/:propertyId/managers/:managerId', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const properties = context.db.get('properties');
    const existing = properties.find((property) => property.id === context.params['propertyId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };
    const managerId = context.params['managerId'];
    const updated: Property = { ...existing, managerIds: existing.managerIds.filter((id) => id !== managerId) };
    context.db.replace('properties', properties.map((property) => property.id === updated.id ? updated : property));
    context.db.batchApply((collections) => {
      collections.users = collections.users.map((candidate) => candidate.id === managerId
        ? { ...candidate, assignedPropertyIds: (candidate.assignedPropertyIds ?? []).filter((id) => id !== updated.id) }
        : candidate);
    });
    return { body: success(buildProperty(context, updated)), status: 200 };
  });

  registry.register('GET', '/api/v1/packages', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const propertyId = context.query.propertyId;
    const packages = context.db.get('packages').filter((item) => item.propertyId === propertyId);
    const page = applyListQuery(packages, context.query, {
      search: (item) => `${item.name}`,
      filters: { status: (item, value) => item.status === value },
      sorters: {
        name: (left, right) => left.name.localeCompare(right.name),
        monthlyRent: (left, right) => left.monthlyRent - right.monthlyRent,
        deposit: (left, right) => left.deposit - right.deposit,
      },
    });
    const data = page.data.map((item) => ({
      ...item,
      usedByBeds: context.db.get('beds').filter((bed) => bed.packageId === item.id).length,
      monthlyRentLabel: formatInr(item.monthlyRent),
      depositLabel: formatInr(item.deposit),
    }));
    return { body: success(data, page.meta), status: 200 };
  });

  registry.register('POST', '/api/v1/packages', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const property = context.db.get('properties').find((item) => item.id === propertyId);
    if (!property) return { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };
    const fields: Record<string, string> = {};
    const name = typeof body['name'] === 'string' ? body['name'].trim() : '';
    const monthlyRent = typeof body['monthlyRent'] === 'number' ? body['monthlyRent'] : -1;
    const deposit = typeof body['deposit'] === 'number' ? body['deposit'] : -1;
    if (!name) fields['name'] = 'Package name is required.';
    if (!Number.isInteger(monthlyRent) || monthlyRent < 0) fields['monthlyRent'] = 'Enter a valid monthly rent.';
    if (!Number.isInteger(deposit) || deposit < 0) fields['deposit'] = 'Enter a valid deposit.';
    const inclusions = Array.isArray(body['inclusions'])
      ? body['inclusions'].filter((value): value is Inclusion => typeof value === 'string' && ['food', 'electricity', 'wifi', 'laundry', 'housekeeping', 'ac'].includes(value))
      : [];
    if (inclusions.includes('food') && (!property.features.mess || !context.db.get('workspaces')[0]?.featureCatalog.mess)) {
      fields['inclusions'] = 'Food is available only when the Mess feature is enabled.';
    }
    if (Object.keys(fields).length) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the package fields.', fields }), status: 422 };
    const item: Package = {
      id: `pkg_${property.code.toLowerCase()}_${Date.now().toString(36)}`,
      propertyId,
      name,
      monthlyRent,
      deposit,
      inclusions,
      gstApplicable: body['gstApplicable'] === true,
      status: body['status'] === 'archived' ? 'archived' : 'active',
    };
    context.db.insert('packages', item);
    return { body: success(item), status: 201 };
  });

  registry.register('PATCH', '/api/v1/packages/:packageId', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const existing = context.db.get('packages').find((item) => item.id === context.params['packageId'] && item.propertyId === propertyId);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Package not found.' }), status: 404 };
    const property = context.db.get('properties').find((item) => item.id === propertyId);
    const inclusions = Array.isArray(body['inclusions'])
      ? body['inclusions'].filter((value): value is Inclusion => typeof value === 'string' && ['food', 'electricity', 'wifi', 'laundry', 'housekeeping', 'ac'].includes(value))
      : existing.inclusions;
    if (inclusions.includes('food') && (!property?.features.mess || !context.db.get('workspaces')[0]?.featureCatalog.mess)) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the package fields.', fields: { inclusions: 'Food is available only when the Mess feature is enabled.' } }), status: 422 };
    }
    const monthlyRent = typeof body['monthlyRent'] === 'number' ? body['monthlyRent'] : existing.monthlyRent;
    const deposit = typeof body['deposit'] === 'number' ? body['deposit'] : existing.deposit;
    if (!Number.isInteger(monthlyRent) || monthlyRent < 0 || !Number.isInteger(deposit) || deposit < 0) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the package fields.', fields: { monthlyRent: 'Enter valid amounts.', deposit: 'Enter valid amounts.' } }), status: 422 };
    }
    const updated: Package = {
      ...existing,
      name: typeof body['name'] === 'string' && body['name'].trim() ? body['name'].trim() : existing.name,
      monthlyRent,
      deposit,
      inclusions,
      gstApplicable: typeof body['gstApplicable'] === 'boolean' ? body['gstApplicable'] : existing.gstApplicable,
      status: body['status'] === 'active' || body['status'] === 'archived' ? body['status'] : existing.status,
    };
    context.db.replace('packages', context.db.get('packages').map((item) => item.id === updated.id ? updated : item));
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/packages/:packageId/status', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const existing = context.db.get('packages').find((item) => item.id === context.params['packageId'] && item.propertyId === body['propertyId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Package not found.' }), status: 404 };
    const status = body['status'];
    if (status !== 'active' && status !== 'archived') {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid package status.', fields: { status: 'Use active or archived.' } }), status: 422 };
    }
    const updated: Package = { ...existing, status };
    context.db.replace('packages', context.db.get('packages').map((item) => item.id === updated.id ? updated : item));
    return { body: success(updated), status: 200 };
  });

  registry.register('POST', '/api/v1/auth/login', (context) => {
    const credentials = loginCredentials(context.request);
    const user = context.db.get('users').find((candidate) => candidate.id === credentials.userId || candidate.email === credentials.email);
    if (!user || (credentials.password !== undefined && credentials.password !== 'demo1234')) {
      return {
        body: failure({ code: 'UNAUTHENTICATED', message: 'Invalid demo credentials.' }),
        status: 401,
      };
    }
    return { body: success({ token: `mock.${user.id}`, user }), status: 200 };
  });

  registry.register('GET', '/api/v1/auth/me', (context) => {
    const user = requiredUser(context);
    return user
      ? { body: success(user), status: 200 }
      : { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
  });

  registry.register('GET', '/api/v1/notifications', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    let notifications = context.db.get('notifications')
      .filter((item) => item.recipientUserId === user.id)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    if (context.query.filters['unread'] === 'true') notifications = notifications.filter((item) => !item.readAt);
    if (context.query.filters['type']) notifications = notifications.filter((item) => item.type === context.query.filters['type']);
    const page = applyListQuery(notifications, context.query);
    return { body: success(page.data, page.meta), status: 200 };
  });

  registry.register('PATCH', '/api/v1/notifications/:notificationId/read', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const notification = context.db.get('notifications').find((item) => item.id === context.params['notificationId'] && item.recipientUserId === user.id);
    if (!notification) return { body: failure({ code: 'NOT_FOUND', message: 'Notification not found.' }), status: 404 };
    const updated = notification.readAt ? notification : { ...notification, readAt: new Date().toISOString() };
    context.db.replace('notifications', context.db.get('notifications').map((item) => item.id === updated.id ? updated : item));
    return { body: success(updated), status: 200 };
  });

  registry.register('POST', '/api/v1/notifications/read-all', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const now = new Date().toISOString();
    let count = 0;
    const notifications = context.db.get('notifications').map((item) => {
      if (item.recipientUserId !== user.id || item.readAt) return item;
      count += 1;
      return { ...item, readAt: now };
    });
    context.db.replace('notifications', notifications);
    return { body: success({ count }), status: 200 };
  });

  registry.register('GET', '/api/v1/settings', (context) => {
    const user = requiredUser(context);
    if (!user) {
      return {
        body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }),
        status: 401,
      };
    }
    return { body: success(context.db.get('workspaces')[0] ?? null), status: 200 };
  });

  registry.register('PATCH', '/api/v1/settings', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const existing = context.db.get('workspaces')[0];
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Workspace not found.' }), status: 404 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const name = typeof body['name'] === 'string' && body['name'].trim() ? body['name'].trim() : existing.name;
    const currency = typeof body['currency'] === 'string' && body['currency'].trim() ? body['currency'].trim().toUpperCase() : existing.currency;
    const featureCatalog = isRecord(body['featureCatalog'])
      ? { ...existing.featureCatalog, ...Object.fromEntries(Object.entries(body['featureCatalog']).filter(([key, value]) => ['mess', 'visitors', 'announcements', 'expenses', 'reports', 'audit'].includes(key) && typeof value === 'boolean')) }
      : existing.featureCatalog;
    const billingBody = isRecord(body['billing']) ? body['billing'] : {};
    const dueDay = typeof billingBody['dueDay'] === 'number' && billingBody['dueDay'] >= 1 && billingBody['dueDay'] <= 28
      ? billingBody['dueDay']
      : existing.billing.dueDay;
    if (dueDay !== existing.billing.dueDay && (dueDay < 1 || dueDay > 28)) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid billing due day.', fields: { dueDay: 'Use a day from 1 to 28.' } }), status: 422 };
    }
    const updated = { ...existing, name, currency, featureCatalog, billing: { dueDay } };
    context.db.replace('workspaces', [updated]);
    return { body: success(updated), status: 200 };
  });

  registry.register('POST', '/api/v1/settings/demo/reset', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    context.db.resetAndReseed();
    return { body: success(context.db.get('workspaces')[0]), status: 200 };
  });

  registry.register('GET', '/api/v1/spaces', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const propertyId = context.query.propertyId;
    if (!propertyId) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Property is required.', fields: { propertyId: 'Select a property.' } }), status: 422 };
    const property = scopedProperties(context).find((candidate) => candidate.id === propertyId);
    if (!property) return { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };

    const floorFilter = context.query.filters['floor'];
    const typeFilter = context.query.filters['roomType'];
    const statusFilter = context.query.filters['status'];
    const tenantSearch = context.query.filters['tenant']?.toLocaleLowerCase();

    const floors = context.db.get('floors')
      .filter((floor) => floor.propertyId === propertyId && (!floorFilter || floor.id === floorFilter))
      .sort((left, right) => left.level - right.level)
      .map((floor) => {
        const rooms = context.db.get('rooms')
          .filter((room) => room.floorId === floor.id && (!typeFilter || room.type === typeFilter))
          .map((room) => {
            let beds = context.db.get('beds').filter((bed) => bed.roomId === room.id);
            if (statusFilter) beds = beds.filter((bed) => bed.status === statusFilter);
            const bedsView = beds.map((bed) => {
              const allocation = bed.status === 'occupied'
                ? context.db.get('allocations').find((item) => item.bedId === bed.id && item.status === 'active')
                : undefined;
              const tenant = allocation
                ? context.db.get('tenants').find((item) => item.id === allocation.tenantId)
                : undefined;
              if (tenantSearch && !tenant?.fullName.toLocaleLowerCase().includes(tenantSearch)) return null;
              const packageItem = bed.packageId ? context.db.get('packages').find((item) => item.id === bed.packageId) : undefined;
              const history = context.db.get('allocations')
                .filter((item) => item.bedId === bed.id)
                .map((item) => {
                  const historyTenant = context.db.get('tenants').find((candidate) => candidate.id === item.tenantId);
                  return { id: item.id, tenantName: historyTenant?.fullName ?? 'Unknown tenant', startDate: item.startDate, endDate: item.endDate, status: item.status };
                });
              return {
                id: bed.id,
                label: bed.label,
                status: bed.status,
                packageId: bed.packageId,
                packageName: packageItem?.name,
                tenantId: tenant?.id,
                tenantName: tenant?.fullName,
                allocationId: allocation?.id,
                history,
              };
            }).filter((bed): bed is NonNullable<typeof bed> => bed !== null);
            return {
              id: room.id,
              name: room.name,
              type: room.type,
              amenities: room.amenities,
              status: room.status,
              beds: bedsView,
            };
          })
          .filter((room) => room.beds.length > 0);
        return { id: floor.id, label: floor.label, level: floor.level, status: floor.status, rooms };
      })
      .filter((floor) => floor.rooms.length > 0 || floor.status === 'pending_approval');

    const allBeds = context.db.get('beds').filter((bed) => bed.propertyId === propertyId);
    const occupied = allBeds.filter((bed) => bed.status === 'occupied').length;
    const stats = {
      total: allBeds.length,
      occupied,
      available: allBeds.filter((bed) => bed.status === 'available').length,
      maintenance: allBeds.filter((bed) => bed.status === 'maintenance').length,
      pendingApproval: allBeds.filter((bed) => bed.status === 'pending_approval').length,
      inactive: allBeds.filter((bed) => bed.status === 'inactive').length,
      occupancyPercent: allBeds.length === 0 ? 0 : Math.round((occupied / allBeds.length) * 100),
    };
    return { body: success({ floors, stats }), status: 200 };
  });

  function addChangeRequest(context: MockHandlerContext, propertyId: string, type: ChangeRequest['type'], payload: ChangeRequest['payload'], createdEntityIds: string[] = []): ChangeRequest {
    const request: ChangeRequest = {
      id: `chg_${Date.now().toString(36)}_${context.db.get('changeRequests').length + 1}`,
      propertyId,
      type,
      payload,
      status: 'pending',
      requestedBy: context.currentUser?.id ?? '',
      createdAt: new Date().toISOString(),
      createdEntityIds,
    };
    context.db.insert('changeRequests', request);
    context.db.get('users').filter((candidate) => candidate.role === 'admin').forEach((admin) => {
      context.db.insert('notifications', {
        id: `notif_${request.id}_${admin.id}`,
        recipientUserId: admin.id,
        type: 'change_request.submitted',
        title: 'Space change request',
        body: `${request.type.replace('add_', 'New ')} requested for property ${propertyId}.`,
        entityRef: { kind: 'change_request', id: request.id },
        createdAt: request.createdAt,
      });
    });
    return request;
  }

  registry.register('POST', '/api/v1/spaces/floors', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (user.role !== 'admin' && user.role !== 'manager') return { body: failure({ code: 'FORBIDDEN', message: 'Admin or Manager access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const label = typeof body['label'] === 'string' ? body['label'].trim() : '';
    const level = typeof body['level'] === 'number' ? body['level'] : 0;
    if (!scopedProperties(context).some((property) => property.id === propertyId)) return { body: failure({ code: 'NOT_FOUND', message: 'Property not found.' }), status: 404 };
    if (!label || !Number.isInteger(level) || level < 1) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the floor fields.', fields: { label: label ? '' : 'Floor label is required.', level: level >= 1 ? '' : 'Level must be positive.' } }), status: 422 };
    if (context.db.get('floors').some((floor) => floor.propertyId === propertyId && (floor.label === label || floor.level === level))) {
      return { body: failure({ code: 'CONFLICT', message: 'A floor with that label or level already exists.' }), status: 409 };
    }
    if (user.role === 'manager') {
      const floor: Floor = { id: `flr_pending_${propertyId}_${Date.now().toString(36)}`, propertyId, label, level, status: 'pending_approval' };
      context.db.insert('floors', floor);
      const request = addChangeRequest(context, propertyId, 'add_floor', { label, level }, [floor.id]);
      return { body: success(request), status: 202 };
    }
    const floor: Floor = { id: `flr_${propertyId}_${Date.now().toString(36)}`, propertyId, label, level, status: 'active' };
    context.db.insert('floors', floor);
    return { body: success(floor), status: 201 };
  });

  registry.register('POST', '/api/v1/spaces/rooms', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (user.role !== 'admin' && user.role !== 'manager') return { body: failure({ code: 'FORBIDDEN', message: 'Admin or Manager access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const floorId = typeof body['floorId'] === 'string' ? body['floorId'] : '';
    const name = typeof body['name'] === 'string' ? body['name'].trim() : '';
    const type = body['type'];
    const capacity = typeof body['capacity'] === 'number' ? body['capacity'] : 0;
    const bedLabels = Array.isArray(body['bedLabels']) ? body['bedLabels'].filter((value): value is string => typeof value === 'string') : [];
    const amenities = Array.isArray(body['amenities']) ? body['amenities'].filter((value): value is string => typeof value === 'string') : [];
    const floor = context.db.get('floors').find((item) => item.id === floorId && item.propertyId === propertyId);
    if (!floor) return { body: failure({ code: 'NOT_FOUND', message: 'Floor not found.' }), status: 404 };
    if (!name || !['single', 'double', 'triple', 'dorm'].includes(String(type)) || !Number.isInteger(capacity) || capacity < 1) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the room fields.', fields: { name: name ? '' : 'Room name is required.', capacity: capacity >= 1 ? '' : 'Capacity must be positive.' } }), status: 422 };
    }
    if (floor.status !== 'active') return { body: failure({ code: 'CONFLICT', message: 'A room cannot be added to an inactive or pending floor.', fields: { floorId: 'Parent floor must be active.' } }), status: 409 };
    if (bedLabels.length > capacity) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Bed labels exceed room capacity.', fields: { bedLabels: 'Label count cannot exceed capacity.' } }), status: 422 };
    if (user.role === 'manager') {
      const room: Room = { id: `room_pending_${propertyId}_${Date.now().toString(36)}`, propertyId, floorId, name, type: type as Room['type'], capacity, amenities, defaultPackageId: typeof body['packageId'] === 'string' ? body['packageId'] : undefined, status: 'pending_approval' };
      context.db.insert('rooms', room);
      const packageId = typeof body['packageId'] === 'string' ? body['packageId'] : undefined;
      const createdIds = bedLabels.map((bedLabel, index) => {
        const bed: Bed = { id: `bed_pending_${room.id}_${index + 1}`, propertyId, roomId: room.id, label: bedLabel, packageId, status: 'pending_approval' };
        context.db.insert('beds', bed);
        return bed.id;
      });
      const request = addChangeRequest(context, propertyId, 'add_room', { floorId, name, type: String(type), capacity, amenities, bedLabels }, [room.id, ...createdIds]);
      return { body: success(request), status: 202 };
    }
    const room: Room = { id: `room_${propertyId}_${Date.now().toString(36)}`, propertyId, floorId, name, type: type as Room['type'], capacity, amenities, defaultPackageId: typeof body['packageId'] === 'string' ? body['packageId'] : undefined, status: 'active' };
    context.db.insert('rooms', room);
    const packageId = typeof body['packageId'] === 'string' ? body['packageId'] : undefined;
    bedLabels.forEach((label, index) => context.db.insert('beds', { id: `bed_${room.id}_${index + 1}`, propertyId, roomId: room.id, label, packageId, status: 'available' }));
    return { body: success(room), status: 201 };
  });

  registry.register('POST', '/api/v1/spaces/beds', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (user.role !== 'admin' && user.role !== 'manager') return { body: failure({ code: 'FORBIDDEN', message: 'Admin or Manager access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const roomId = typeof body['roomId'] === 'string' ? body['roomId'] : '';
    const label = typeof body['label'] === 'string' ? body['label'].trim() : '';
    const room = context.db.get('rooms').find((item) => item.id === roomId && item.propertyId === propertyId);
    if (!room) return { body: failure({ code: 'NOT_FOUND', message: 'Room not found.' }), status: 404 };
    if (room.status !== 'active') return { body: failure({ code: 'CONFLICT', message: 'A bed cannot be added to an inactive or pending room.', fields: { roomId: 'Parent room must be active.' } }), status: 409 };
    if (!label) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Bed label is required.', fields: { label: 'Bed label is required.' } }), status: 422 };
    const occupiedCount = context.db.get('beds').filter((bed) => bed.roomId === roomId && bed.status === 'occupied').length;
    if (room.capacity <= context.db.get('beds').filter((bed) => bed.roomId === roomId).length) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Room capacity is exceeded.', fields: { roomId: 'Add beds only within room capacity.' } }), status: 422 };
    }
    if (user.role === 'manager') {
      const bed: Bed = { id: `bed_pending_${roomId}_${Date.now().toString(36)}`, propertyId, roomId, label, packageId: typeof body['packageId'] === 'string' ? body['packageId'] : room.defaultPackageId, status: 'pending_approval' };
      context.db.insert('beds', bed);
      const request = addChangeRequest(context, propertyId, 'add_bed', { roomId, label, occupiedCount }, [bed.id]);
      return { body: success(request), status: 202 };
    }
    const bed: Bed = { id: `bed_${roomId}_${Date.now().toString(36)}`, propertyId, roomId, label, packageId: typeof body['packageId'] === 'string' ? body['packageId'] : room.defaultPackageId, status: 'available' };
    context.db.insert('beds', bed);
    return { body: success(bed), status: 201 };
  });

  registry.register('PATCH', '/api/v1/spaces/floors/:floorId/status', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const floors = context.db.get('floors');
    const existing = floors.find((floor) => floor.id === context.params['floorId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Floor not found.' }), status: 404 };
    const status = body['status'];
    if (status === 'inactive') {
      const activeRooms = context.db.get('rooms').filter((room) => room.floorId === existing.id && room.status === 'active');
      if (activeRooms.length) return { body: failure({ code: 'CONFLICT', message: 'Cannot deactivate a floor with active rooms.', fields: { status: 'Deactivate active rooms first.' } }), status: 409 };
    }
    if (status !== 'active' && status !== 'inactive') return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid floor status.' }), status: 422 };
    const updated: Floor = { ...existing, status };
    context.db.replace('floors', floors.map((floor) => floor.id === updated.id ? updated : floor));
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/spaces/rooms/:roomId', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const rooms = context.db.get('rooms');
    const existing = rooms.find((room) => room.id === context.params['roomId'] && room.propertyId === body['propertyId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Room not found.' }), status: 404 };
    const capacity = typeof body['capacity'] === 'number' ? body['capacity'] : existing.capacity;
    const occupiedBeds = context.db.get('beds').filter((bed) => bed.roomId === existing.id && bed.status === 'occupied').length;
    if (capacity < occupiedBeds) return { body: failure({ code: 'CONFLICT', message: 'Capacity cannot be below occupied bed count.', fields: { capacity: `At least ${occupiedBeds} beds are occupied.` } }), status: 409 };
    const status = body['status'];
    if (status === 'inactive') {
      const activeAllocation = context.db.get('allocations').some((allocation) => allocation.status === 'active' && context.db.get('beds').some((bed) => bed.roomId === existing.id && bed.id === allocation.bedId));
      if (activeAllocation) return { body: failure({ code: 'CONFLICT', message: 'Cannot deactivate a room with active allocations.', fields: { status: 'Check out active tenants first.' } }), status: 409 };
    }
    const updated: Room = {
      ...existing,
      name: typeof body['name'] === 'string' && body['name'].trim() ? body['name'].trim() : existing.name,
      type: ['single', 'double', 'triple', 'dorm'].includes(String(body['type'])) ? body['type'] as Room['type'] : existing.type,
      capacity,
      amenities: Array.isArray(body['amenities']) ? body['amenities'].filter((value): value is string => typeof value === 'string') : existing.amenities,
      status: status === 'active' || status === 'inactive' ? status : existing.status,
    };
    context.db.replace('rooms', rooms.map((room) => room.id === updated.id ? updated : room));
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/spaces/beds/:bedId', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const beds = context.db.get('beds');
    const existing = beds.find((bed) => bed.id === context.params['bedId'] && bed.propertyId === body['propertyId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Bed not found.' }), status: 404 };
    const status = body['status'];
    if (status === 'inactive') {
      const activeAllocation = context.db.get('allocations').some((allocation) => allocation.status === 'active' && allocation.bedId === existing.id);
      if (activeAllocation) return { body: failure({ code: 'CONFLICT', message: 'Cannot deactivate an occupied bed.', fields: { status: 'Check out the active tenant first.' } }), status: 409 };
    }
    if (status !== undefined && !['available', 'maintenance', 'inactive'].includes(String(status))) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid bed status.' }), status: 422 };
    }
    const updated: Bed = {
      ...existing,
      label: typeof body['label'] === 'string' && body['label'].trim() ? body['label'].trim() : existing.label,
      packageId: typeof body['packageId'] === 'string' ? body['packageId'] : existing.packageId,
      status: status === 'available' || status === 'maintenance' || status === 'inactive' ? status : existing.status,
    };
    context.db.replace('beds', beds.map((bed) => bed.id === updated.id ? updated : bed));
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/spaces/beds/:bedId/maintenance', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (user.role !== 'admin' && user.role !== 'manager') return { body: failure({ code: 'FORBIDDEN', message: 'Admin or Manager access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const beds = context.db.get('beds');
    const existing = beds.find((bed) => bed.id === context.params['bedId'] && bed.propertyId === body['propertyId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Bed not found.' }), status: 404 };
    if (existing.status === 'occupied') return { body: failure({ code: 'CONFLICT', message: 'Occupied beds cannot be moved to maintenance.', fields: { status: 'Check out the active tenant first.' } }), status: 409 };
    const maintenance = body['maintenance'] === true;
    const updated: Bed = { ...existing, status: maintenance ? 'maintenance' : 'available' };
    context.db.replace('beds', beds.map((bed) => bed.id === updated.id ? updated : bed));
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/auth/profile', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const updated = {
      ...user,
      name: typeof body['name'] === 'string' && body['name'].trim() ? body['name'].trim() : user.name,
      phone: typeof body['phone'] === 'string' ? body['phone'].trim() : user.phone,
    };
    context.db.replace('users', context.db.get('users').map((candidate) => candidate.id === user.id ? updated : candidate));
    return { body: success(updated), status: 200 };
  });

  function billingListItem(context: MockHandlerContext, bill: Bill) {
    const tenant = context.db.get('tenants').find((item) => item.id === bill.tenantId);
    const property = context.db.get('properties').find((item) => item.id === bill.propertyId);
    const allocation = context.db.get('allocations').find((item) => item.id === bill.allocationId);
    const bed = allocation ? context.db.get('beds').find((item) => item.id === allocation.bedId) : undefined;
    const room = bed ? context.db.get('rooms').find((item) => item.id === bed.roomId) : undefined;
    return {
      ...bill,
      tenantName: tenant?.fullName ?? 'Unknown tenant',
      propertyName: property?.name ?? 'Unknown property',
      roomName: room?.name,
      paidPercent: bill.total === 0 ? 100 : Math.min(100, Math.round((bill.paid / bill.total) * 100)),
    };
  }

  function rankBill(status: BillStatus): number {
    const rank: Record<BillStatus, number> = { overdue: 0, due: 1, partially_paid: 2, draft: 3, paid: 4, void: 5 };
    return rank[status];
  }

  registry.register('GET', '/api/v1/bills', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (!['admin', 'manager'].includes(user.role)) return { body: failure({ code: 'FORBIDDEN', message: 'Billing access is required.' }), status: 403 };
    let bills = context.db.get('bills').filter((bill) => scopedProperties(context).some((property) => property.id === bill.propertyId));
    const propertyFilter = context.query.filters['property'];
    const statusFilter = context.query.filters['status'];
    const roomFilter = context.query.filters['room'];
    const periodFilter = context.query.filters['period'];
    if (propertyFilter) bills = bills.filter((bill) => bill.propertyId === propertyFilter);
    if (statusFilter) bills = bills.filter((bill) => bill.status === statusFilter);
    if (periodFilter) bills = bills.filter((bill) => bill.period === periodFilter);
    if (roomFilter) bills = bills.filter((bill) => {
      const allocation = context.db.get('allocations').find((item) => item.id === bill.allocationId);
      const bed = allocation ? context.db.get('beds').find((item) => item.id === allocation.bedId) : undefined;
      return bed ? bed.roomId === roomFilter : false;
    });
    if (context.query.q) {
      const query = context.query.q.toLocaleLowerCase();
      bills = bills.filter((bill) => {
        const tenant = context.db.get('tenants').find((item) => item.id === bill.tenantId);
        return tenant ? `${tenant.fullName} ${tenant.phone}`.toLocaleLowerCase().includes(query) : false;
      });
    }
    const rank: Record<BillStatus, number> = { overdue: 0, due: 1, partially_paid: 2, draft: 3, paid: 4, void: 5 };
    bills = [...bills].sort((left, right) => rank[left.status] - rank[right.status] || left.dueDate.localeCompare(right.dueDate));
    const page = applyListQuery(bills, context.query);
    const allVisible = bills;
    const kpis = {
      billed: allVisible.reduce((sum, bill) => sum + bill.total, 0),
      collected: allVisible.reduce((sum, bill) => sum + bill.paid, 0),
      outstanding: allVisible.reduce((sum, bill) => sum + Math.max(0, bill.total - bill.paid), 0),
      overdueCount: allVisible.filter((bill) => bill.status === 'overdue').length,
    };
    const response = success(page.data.map((bill) => billingListItem(context, bill)), page.meta);
    return { body: { ...response, kpis } as ApiResponse<unknown> & { kpis: typeof kpis }, status: 200 };
  });

  registry.register('GET', '/api/v1/bills/:billId', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const bill = context.db.get('bills').find((item) => item.id === context.params['billId']);
    if (!bill || !scopedProperties(context).some((property) => property.id === bill.propertyId)) return { body: failure({ code: 'NOT_FOUND', message: 'Bill not found.' }), status: 404 };
    if (user.role === 'manager') {
      const tenant = context.db.get('tenants').find((item) => item.id === bill.tenantId);
      if (!tenant) return { body: failure({ code: 'NOT_FOUND', message: 'Tenant not found.' }), status: 404 };
    }
    const payments = context.db.get('payments').filter((payment) => payment.billId === bill.id);
    return { body: success({ bill: billingListItem(context, bill), lines: bill.lines, payments }), status: 200 };
  });

  registry.register('POST', '/api/v1/bills/generate', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const period = typeof body['period'] === 'string' ? body['period'] : '';
    if (!/^\d{4}-\d{2}$/.test(period)) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid billing period.', fields: { period: 'Use YYYY-MM.' } }), status: 422 };
    const workspace = context.db.get('workspaces')[0];
    const dueDay = workspace?.billing.dueDay ?? 5;
    const allocations = context.db.get('allocations').filter((allocation) => allocation.status === 'active');
    const existingKeys = new Set(context.db.get('bills').filter((bill) => bill.period === period).map((bill) => `${bill.tenantId}:${bill.allocationId}`));
    const generated: Bill[] = [];
    allocations.forEach((allocation) => {
      const key = `${allocation.tenantId}:${allocation.id}`;
      if (existingKeys.has(key)) return;
      const dueDate = `${period}-${String(dueDay).padStart(2, '0')}`;
      const rent = allocation.packageSnapshot.monthlyRent;
      const lines: BillLine[] = [{ type: 'rent', label: 'Monthly rent', amount: rent }];
      const property = context.db.get('properties').find((item) => item.id === allocation.propertyId);
      if (property?.billing.gstEnabled && allocation.packageSnapshot.gstApplicable) {
        const gst = property.billing.gstMode === 'additional'
          ? Math.round((rent * property.billing.gstRatePercent) / 100)
          : 0;
        if (gst > 0) lines.push({ type: 'gst', label: 'GST', amount: gst });
      }
      const total = lines.reduce((sum, line) => sum + line.amount, 0);
      const bill: Bill = {
        id: `bill_${allocation.id}_${period}`,
        tenantId: allocation.tenantId,
        propertyId: allocation.propertyId,
        allocationId: allocation.id,
        period: period as Period,
        dueDate,
        lines,
        total,
        paid: 0,
        status: 'due',
      };
      context.db.insert('bills', bill);
      generated.push(bill);
    });
    generated.forEach((bill) => context.db.insert('notifications', {
      id: `notif_generated_${bill.id}`,
      recipientUserId: context.db.get('users').find((user) => user.tenantId === bill.tenantId)?.id ?? '',
      type: 'bill.generated',
      title: 'Bill generated',
      body: `A bill for ${bill.period} was generated.`,
      entityRef: { kind: 'bill', id: bill.id },
      createdAt: new Date().toISOString(),
    }));
    return { body: success(generated), status: 201 };
  });

  registry.register('POST', '/api/v1/bills/:billId/payments', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const bill = context.db.get('bills').find((item) => item.id === context.params['billId']);
    if (!bill) return { body: failure({ code: 'NOT_FOUND', message: 'Bill not found.' }), status: 404 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const amount = typeof body['amount'] === 'number' ? body['amount'] : 0;
    const outstanding = bill.total - bill.paid;
    if (!Number.isInteger(amount) || amount <= 0) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Payment amount is invalid.', fields: { amount: 'Enter a positive integer amount.' } }), status: 422 };
    if (amount > outstanding) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Payment exceeds outstanding balance.', fields: { amount: `Maximum payable is ${outstanding}.` } }), status: 422 };
    const method = body['method'];
    if (!['cash', 'upi', 'bank_transfer', 'card'].includes(String(method))) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid payment method.', fields: { method: 'Choose a valid payment method.' } }), status: 422 };
    const paid = bill.paid + amount;
    const updated: Bill = { ...bill, paid, status: paid === bill.total ? 'paid' : 'partially_paid' };
    context.db.replace('bills', context.db.get('bills').map((item) => item.id === updated.id ? updated : item));
    context.db.insert('payments', { id: `pay_${updated.id}_${Date.now()}`, billId: updated.id, amount, method: method as Payment['method'], paidAt: new Date().toISOString(), reference: typeof body['reference'] === 'string' ? body['reference'] : undefined, recordedBy: user.id });
    const tenantUser = context.db.get('users').find((item) => item.tenantId === updated.tenantId);
    if (tenantUser) context.db.insert('notifications', { id: `notif_paid_${updated.id}_${Date.now()}`, recipientUserId: tenantUser.id, type: 'bill.paid', title: 'Payment recorded', body: `${formatInr(amount)} was recorded against bill ${updated.id}.`, entityRef: { kind: 'bill', id: updated.id }, createdAt: new Date().toISOString() });
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/bills/:billId/void', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const bill = context.db.get('bills').find((item) => item.id === context.params['billId']);
    if (!bill) return { body: failure({ code: 'NOT_FOUND', message: 'Bill not found.' }), status: 404 };
    if (bill.paid > 0) return { body: failure({ code: 'CONFLICT', message: 'A bill with payments cannot be voided.', fields: { billId: 'Remove or reverse payments before voiding.' } }), status: 409 };
    const updated: Bill = { ...bill, status: 'void' };
    context.db.replace('bills', context.db.get('bills').map((item) => item.id === updated.id ? updated : item));
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/bills/:billId/adjustment', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const bill = context.db.get('bills').find((item) => item.id === context.params['billId']);
    if (!bill) return { body: failure({ code: 'NOT_FOUND', message: 'Bill not found.' }), status: 404 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const amount = typeof body['amount'] === 'number' ? body['amount'] : 0;
    const label = typeof body['label'] === 'string' ? body['label'].trim() : 'Adjustment';
    if (!Number.isInteger(amount) || amount === 0) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Adjustment amount is invalid.', fields: { amount: 'Enter a non-zero integer amount.' } }), status: 422 };
    if (bill.status === 'paid' || bill.status === 'void') return { body: failure({ code: 'CONFLICT', message: 'Paid or void bills cannot be adjusted.' }), status: 409 };
    const lines: BillLine[] = [...bill.lines.filter((line) => line.type !== 'adjustment'), { type: 'adjustment', label, amount }];
    const total = lines.reduce((sum, line) => sum + line.amount, 0);
    const updated: Bill = { ...bill, lines, total, status: bill.paid >= total ? 'paid' : bill.paid > 0 ? 'partially_paid' : bill.status };
    context.db.replace('bills', context.db.get('bills').map((item) => item.id === updated.id ? updated : item));
    return { body: success(updated), status: 200 };
  });

  registry.register('GET', '/api/v1/tenant/bills', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'tenant' || !user.tenantId) return { body: failure({ code: 'FORBIDDEN', message: 'Tenant billing access is required.' }), status: 403 };
    const bills = context.db.get('bills')
      .filter((bill) => bill.tenantId === user.tenantId)
      .sort((left, right) => right.period.localeCompare(left.period) || rankBill(left.status) - rankBill(right.status));
    const data = bills.map((bill) => billingListItem(context, bill));
    const current = data.find((bill) => bill.status !== 'paid' && bill.status !== 'void') ?? data[0];
    return { body: { data, current } as unknown as ApiResponse<typeof data[number][]> & { current: typeof current }, status: 200 };
  });

  registry.register('GET', '/api/v1/tenant/bills/:billId', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'tenant' || !user.tenantId) return { body: failure({ code: 'FORBIDDEN', message: 'Tenant billing access is required.' }), status: 403 };
    const bill = context.db.get('bills').find((item) => item.id === context.params['billId'] && item.tenantId === user.tenantId);
    if (!bill) return { body: failure({ code: 'NOT_FOUND', message: 'Bill not found.' }), status: 404 };
    const payments = context.db.get('payments').filter((payment) => payment.billId === bill.id);
    return { body: success({ bill: billingListItem(context, bill), lines: bill.lines, payments }), status: 200 };
  });

  registry.register('POST', '/api/v1/electricity', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const roomId = typeof body['roomId'] === 'string' ? body['roomId'] : '';
    const period = typeof body['period'] === 'string' ? body['period'] : '';
    const total = typeof body['total'] === 'number' ? body['total'] : -1;
    if (!/^\d{4}-\d{2}$/.test(period) || !Number.isInteger(total) || total < 0) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid electricity entry.', fields: { period: 'Use YYYY-MM.', total: 'Enter a non-negative amount.' } }), status: 422 };
    if (!context.db.get('rooms').some((room) => room.id === roomId && room.propertyId === propertyId)) return { body: failure({ code: 'NOT_FOUND', message: 'Room not found.' }), status: 404 };
    const existing = context.db.get('electricityEntries').find((entry) => entry.propertyId === propertyId && entry.roomId === roomId && entry.period === period);
    const entry = existing
      ? { ...existing, total }
      : { id: `elec_${roomId}_${period}`, propertyId, roomId, period: period as Period, units: 0, total } as ElectricityEntry;
    context.db.replace('electricityEntries', existing
      ? context.db.get('electricityEntries').map((item) => item.id === existing.id ? entry : item)
      : [...context.db.get('electricityEntries'), entry]);
    const allocations = context.db.get('allocations').filter((allocation) => allocation.status === 'active' && context.db.get('beds').some((bed) => bed.id === allocation.bedId && bed.roomId === roomId));
    const eligible = allocations.filter((allocation) => !allocation.packageSnapshot.inclusions.includes('electricity')).sort((left, right) => left.startDate.localeCompare(right.startDate) || left.id.localeCompare(right.id));
    const base = eligible.length ? Math.floor(total / eligible.length) : 0;
    const remainder = eligible.length ? total - base * eligible.length : 0;
    const split = eligible.map((allocation, index) => ({ tenantId: allocation.tenantId, allocationId: allocation.id, amount: base + (index < remainder ? 1 : 0) }));
    return { body: success({ entry, eligibleCount: eligible.length, split }), status: 200 };
  });

  function complaintListItem(context: MockHandlerContext, complaint: Complaint) {
    const tenant = context.db.get('tenants').find((item) => item.id === complaint.tenantId);
    const property = context.db.get('properties').find((item) => item.id === complaint.propertyId);
    const reopenEntries = complaint.timeline.filter((entry) => entry.kind === 'status' && entry.text.toLocaleLowerCase().includes('reopened'));
    return {
      ...complaint,
      tenantName: tenant?.fullName,
      propertyName: property?.name,
      reopenedCount: reopenEntries.length,
    };
  }

  function scopedComplaints(context: MockHandlerContext): Complaint[] {
    const user = requiredUser(context);
    if (!user) return [];
    if (user.role === 'admin') return context.db.get('complaints');
    if (user.role === 'manager') {
      const propertyIds = new Set(context.db.get('properties').filter((property) => property.managerIds.includes(user.id)).map((property) => property.id));
      return context.db.get('complaints').filter((complaint) => propertyIds.has(complaint.propertyId));
    }
    return user.tenantId
      ? context.db.get('complaints').filter((complaint) => context.db.get('tenants').some((tenant) => tenant.id === user.tenantId && tenant.id === complaint.tenantId))
      : [];
  }

  function addComplaintNotification(context: MockHandlerContext, recipientId: string, type: string, title: string, body: string, complaint: Complaint): void {
    context.db.insert('notifications', {
      id: `notif_${type}_${complaint.id}_${recipientId}_${Date.now()}`,
      recipientUserId: recipientId,
      type,
      title,
      body,
      entityRef: { kind: 'complaint', id: complaint.id },
      createdAt: new Date().toISOString(),
    });
  }

  registry.register('GET', '/api/v1/complaints', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    let complaints = scopedComplaints(context);
    const propertyFilter = context.query.filters['property'];
    const statusFilter = context.query.filters['status'];
    const priorityFilter = context.query.filters['priority'];
    const categoryFilter = context.query.filters['category'];
    if (propertyFilter) complaints = complaints.filter((complaint) => complaint.propertyId === propertyFilter);
    if (statusFilter) complaints = complaints.filter((complaint) => complaint.status === statusFilter);
    if (priorityFilter) complaints = complaints.filter((complaint) => complaint.priority === priorityFilter);
    if (categoryFilter) complaints = complaints.filter((complaint) => complaint.category === categoryFilter);
    if (context.query.q) {
      const query = context.query.q.toLocaleLowerCase();
      complaints = complaints.filter((complaint) => `${complaint.title} ${complaint.description}`.toLocaleLowerCase().includes(query));
    }
    const page = applyListQuery(complaints, context.query);
    return { body: success(page.data.map((complaint) => complaintListItem(context, complaint)), page.meta), status: 200 };
  });

  registry.register('GET', '/api/v1/complaints/:complaintId', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const complaint = scopedComplaints(context).find((item) => item.id === context.params['complaintId']);
    return complaint ? { body: success(complaintListItem(context, complaint)), status: 200 } : { body: failure({ code: 'NOT_FOUND', message: 'Complaint not found.' }), status: 404 };
  });

  registry.register('POST', '/api/v1/complaints', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'tenant' || !user.tenantId) return { body: failure({ code: 'FORBIDDEN', message: 'Tenant complaint access is required.' }), status: 403 };
    const tenant = context.db.get('tenants').find((item) => item.id === user.tenantId);
    if (!tenant) return { body: failure({ code: 'NOT_FOUND', message: 'Tenant not found.' }), status: 404 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const title = typeof body['title'] === 'string' ? body['title'].trim() : '';
    const description = typeof body['description'] === 'string' ? body['description'].trim() : '';
    const category = body['category'];
    const priority = body['priority'];
    const fields: Record<string, string> = {};
    if (!title) fields['title'] = 'Title is required.';
    if (!description) fields['description'] = 'Description is required.';
    if (!['plumbing', 'electrical', 'wifi', 'food', 'carpentry', 'housekeeping', 'other'].includes(String(category))) fields['category'] = 'Choose a valid category.';
    if (!['low', 'medium', 'high', 'urgent'].includes(String(priority))) fields['priority'] = 'Choose a valid priority.';
    if (Object.keys(fields).length) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check complaint fields.', fields }), status: 422 };
    const now = new Date().toISOString();
    const complaint: Complaint = {
      id: `cmp_${Date.now().toString(36)}_${context.db.get('complaints').length + 1}`,
      propertyId: tenant.propertyId,
      tenantId: tenant.id,
      category: category as Complaint['category'],
      priority: priority as Complaint['priority'],
      status: 'open',
      title,
      description,
      attachmentName: typeof body['attachmentName'] === 'string' ? body['attachmentName'] : undefined,
      timeline: [{ at: now, actorId: user.id, kind: 'created', text: 'Complaint created' }],
    };
    context.db.insert('complaints', complaint);
    context.db.get('properties').find((property) => property.id === tenant.propertyId)?.managerIds.forEach((managerId) => {
      addComplaintNotification(context, managerId, 'complaint.created', 'Complaint created', `${tenant.fullName} created ${title}.`, complaint);
    });
    if (complaint.priority === 'urgent') context.db.get('users').filter((candidate) => candidate.role === 'admin').forEach((admin) => {
      addComplaintNotification(context, admin.id, 'complaint.created', 'Urgent complaint', `${tenant.fullName} created urgent complaint ${title}.`, complaint);
    });
    return { body: success(complaint), status: 201 };
  });

  registry.register('PATCH', '/api/v1/complaints/:complaintId/status', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const complaint = scopedComplaints(context).find((item) => item.id === context.params['complaintId']);
    if (!complaint) return { body: failure({ code: 'NOT_FOUND', message: 'Complaint not found.' }), status: 404 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const status = body['status'];
    const isStaff = user.role === 'admin' || user.role === 'manager';
    const isAuthor = user.role === 'tenant' && user.tenantId === complaint.tenantId;
    if (!isStaff && !isAuthor) return { body: failure({ code: 'FORBIDDEN', message: 'Complaint access is required.' }), status: 403 };
    const allowed = (complaint.status === 'open' && status === 'in_progress')
      || (complaint.status === 'in_progress' && status === 'resolved')
      || (complaint.status === 'resolved' && status === 'closed');
    if (!allowed) {
      if (complaint.status === 'resolved' && status === 'in_progress') {
        const reopenedCount = complaint.timeline.filter((entry) => entry.kind === 'status' && entry.text.toLocaleLowerCase().includes('reopened')).length;
        if (reopenedCount >= 1) return { body: failure({ code: 'CONFLICT', message: 'Complaint was already reopened once.' }), status: 409 };
      } else return { body: failure({ code: 'CONFLICT', message: 'Invalid complaint status transition.' }), status: 409 };
    }
    const now = new Date().toISOString();
    const reopened = complaint.status === 'resolved' && status === 'in_progress';
    const text = reopened ? 'Complaint reopened by tenant' : `Status changed to ${String(status).replace('_', ' ')}`;
    const updated: Complaint = {
      ...complaint,
      status: reopened ? 'in_progress' : status as Complaint['status'],
      timeline: [...complaint.timeline, { at: now, actorId: user.id, kind: 'status', text }],
    };
    context.db.replace('complaints', context.db.get('complaints').map((item) => item.id === updated.id ? updated : item));
    const author = context.db.get('users').find((candidate) => candidate.tenantId === updated.tenantId);
    if (author) addComplaintNotification(context, author.id, 'complaint.status_changed', 'Complaint updated', `${updated.title} is now ${updated.status.replace('_', ' ')}.`, updated);
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/complaints/:complaintId/assign', (context) => {
    const user = requiredUser(context);
    if (!user || (user.role !== 'admin' && user.role !== 'manager')) return { body: failure({ code: 'FORBIDDEN', message: 'Complaint staff access is required.' }), status: 403 };
    const complaint = scopedComplaints(context).find((item) => item.id === context.params['complaintId']);
    if (!complaint) return { body: failure({ code: 'NOT_FOUND', message: 'Complaint not found.' }), status: 404 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const assigneeName = typeof body['assigneeName'] === 'string' ? body['assigneeName'].trim() : '';
    if (!assigneeName) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Assignee name is required.', fields: { assigneeName: 'Select or enter an assignee.' } }), status: 422 };
    const assigneeUserId = typeof body['assigneeUserId'] === 'string' ? body['assigneeUserId'] : undefined;
    const updated: Complaint = {
      ...complaint,
      assignee: { name: assigneeName, ...(assigneeUserId ? { userId: assigneeUserId } : {}) },
      timeline: [...complaint.timeline, { at: new Date().toISOString(), actorId: user.id, kind: 'assigned', text: `Assigned to ${assigneeName}` }],
    };
    context.db.replace('complaints', context.db.get('complaints').map((item) => item.id === updated.id ? updated : item));
    if (assigneeUserId) addComplaintNotification(context, assigneeUserId, 'complaint.assigned', 'Complaint assigned', `${updated.title} was assigned to you.`, updated);
    return { body: success(updated), status: 200 };
  });

  registry.register('POST', '/api/v1/complaints/:complaintId/comments', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const complaint = scopedComplaints(context).find((item) => item.id === context.params['complaintId']);
    if (!complaint) return { body: failure({ code: 'NOT_FOUND', message: 'Complaint not found.' }), status: 404 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const text = typeof body['text'] === 'string' ? body['text'].trim() : '';
    if (!text) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Comment is required.', fields: { text: 'Enter a comment.' } }), status: 422 };
    const updated: Complaint = { ...complaint, timeline: [...complaint.timeline, { at: new Date().toISOString(), actorId: user.id, kind: 'comment', text }] };
    context.db.replace('complaints', context.db.get('complaints').map((item) => item.id === updated.id ? updated : item));
    const author = context.db.get('users').find((candidate) => candidate.tenantId === updated.tenantId);
    if (author && author.id !== user.id) addComplaintNotification(context, author.id, 'complaint.commented', 'Complaint comment', `A comment was added to ${updated.title}.`, updated);
    return { body: success(updated), status: 200 };
  });

  function scopedTenants(context: MockHandlerContext): Tenant[] {
    const user = requiredUser(context);
    if (!user) return [];
    if (user.role === 'admin') return context.db.get('tenants');
    if (user.role === 'manager') {
      const propertyIds = new Set(context.db.get('properties').filter((property) => property.managerIds.includes(user.id)).map((property) => property.id));
      return context.db.get('tenants').filter((tenant) => propertyIds.has(tenant.propertyId));
    }
    return user.tenantId ? context.db.get('tenants').filter((tenant) => tenant.id === user.tenantId) : [];
  }

  function tenantListItem(context: MockHandlerContext, tenant: Tenant) {
    const property = context.db.get('properties').find((item) => item.id === tenant.propertyId);
    const allocation = context.db.get('allocations').find((item) => item.tenantId === tenant.id && item.status === 'active');
    const bed = allocation ? context.db.get('beds').find((item) => item.id === allocation.bedId) : undefined;
    const room = bed ? context.db.get('rooms').find((item) => item.id === bed.roomId) : undefined;
    const floor = room ? context.db.get('floors').find((item) => item.id === room.floorId) : undefined;
    const tenantBills = context.db.get('bills').filter((bill) => bill.tenantId === tenant.id);
    const overdue = tenantBills.some((bill) => bill.status === 'overdue');
    const due = tenantBills.some((bill) => bill.status === 'due' || bill.status === 'partially_paid');
    const duesAmount = tenantBills.reduce((total, bill) => total + Math.max(0, bill.total - bill.paid), 0);
    return {
      ...tenant,
      propertyName: property?.name ?? 'Unassigned',
      floorLabel: floor?.label,
      roomName: room?.name,
      bedLabel: bed?.label,
      duesBadge: overdue ? 'overdue' as const : due ? 'due' as const : 'none' as const,
      duesAmount,
      allocation,
    };
  }

  registry.register('GET', '/api/v1/tenants', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (!['admin', 'manager'].includes(user.role)) return { body: failure({ code: 'FORBIDDEN', message: 'Tenant list access is required.' }), status: 403 };
    let tenants = scopedTenants(context);
    const statusFilter = context.query.filters['status'];
    const kycFilter = context.query.filters['kyc'];
    const propertyFilter = context.query.filters['property'];
    const floorFilter = context.query.filters['floor'];
    tenants = tenants.filter((tenant) =>
      (!statusFilter || tenant.status === statusFilter)
      && (!kycFilter || tenant.kycStatus === kycFilter)
      && (!propertyFilter || tenant.propertyId === propertyFilter));
    if (floorFilter) {
      tenants = tenants.filter((tenant) => {
        const allocation = context.db.get('allocations').find((item) => item.tenantId === tenant.id && item.status === 'active');
        const bed = allocation ? context.db.get('beds').find((item) => item.id === allocation.bedId) : undefined;
        const room = bed ? context.db.get('rooms').find((item) => item.id === bed.roomId) : undefined;
        const floor = room ? context.db.get('floors').find((item) => item.id === room.floorId) : undefined;
        return floor?.id === floorFilter;
      });
    }
    const page = applyListQuery(tenants, context.query, {
      search: (tenant) => `${tenant.fullName} ${tenant.phone} ${tenant.email}`,
      sorters: {
        name: (left, right) => left.fullName.localeCompare(right.fullName),
        status: (left, right) => left.status.localeCompare(right.status),
        kyc: (left, right) => left.kycStatus.localeCompare(right.kycStatus),
      },
    });
    return { body: success(page.data.map((tenant) => tenantListItem(context, tenant)), page.meta), status: 200 };
  });

  registry.register('GET', '/api/v1/tenants/:tenantId', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    const tenant = scopedTenants(context).find((item) => item.id === context.params['tenantId']);
    if (!tenant) return { body: failure({ code: 'NOT_FOUND', message: 'Tenant not found.' }), status: 404 };
    const allocations = context.db.get('allocations')
      .filter((allocation) => allocation.tenantId === tenant.id)
      .sort((left, right) => right.startDate.localeCompare(left.startDate));
    const bills = context.db.get('bills')
      .filter((bill) => bill.tenantId === tenant.id)
      .sort((left, right) => right.period.localeCompare(left.period))
      .map((bill) => ({ id: bill.id, period: bill.period, total: bill.total, paid: bill.paid, status: bill.status }));
    const complaints = context.db.get('complaints')
      .filter((complaint) => complaint.tenantId === tenant.id)
      .map((complaint) => ({ id: complaint.id, title: complaint.title, status: complaint.status, priority: complaint.priority }));
    return { body: success({ tenant: tenantListItem(context, tenant), allocations, bills, complaints }), status: 200 };
  });

  registry.register('POST', '/api/v1/tenants', (context) => {
    const user = requiredUser(context);
    if (!user || (user.role !== 'admin' && user.role !== 'manager')) return { body: failure({ code: 'FORBIDDEN', message: 'Tenant onboarding access is required.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const fullName = typeof body['fullName'] === 'string' ? body['fullName'].trim() : '';
    const email = typeof body['email'] === 'string' ? body['email'].trim() : '';
    const phone = typeof body['phone'] === 'string' ? body['phone'].replace(/\s/g, '').trim() : '';
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const fields: Record<string, string> = {};
    if (!fullName) fields['fullName'] = 'Full name is required.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields['email'] = 'Enter a valid email address.';
    if (!/^\+?\d{10,13}$/.test(phone)) fields['phone'] = 'Enter a valid phone number.';
    if (context.db.get('tenants').some((tenant) => tenant.phone.replace(/\s/g, '') === phone)) fields['phone'] = 'Phone number already exists.';
    if (!scopedProperties(context).some((property) => property.id === propertyId)) fields['propertyId'] = 'Select an accessible property.';
    if (Object.keys(fields).length) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check tenant fields.', fields }), status: 422 };
    const tenant: Tenant = {
      id: `ten_${Date.now().toString(36)}`,
      propertyId,
      fullName,
      phone,
      email,
      gender: typeof body['gender'] === 'string' ? body['gender'] : undefined,
      dob: typeof body['dob'] === 'string' ? body['dob'] : undefined,
      occupation: typeof body['occupation'] === 'string' ? body['occupation'] : undefined,
      emergencyContact: {
        name: typeof body['emergencyName'] === 'string' ? body['emergencyName'] : '',
        phone: typeof body['emergencyPhone'] === 'string' ? body['emergencyPhone'] : '',
        relation: typeof body['relation'] === 'string' ? body['relation'] : '',
      },
      status: 'onboarding',
      kycStatus: 'not_submitted',
      documents: [],
    };
    context.db.insert('tenants', tenant);
    context.db.insert('users', {
      id: `usr_${tenant.id}`,
      role: 'tenant',
      name: tenant.fullName,
      email: tenant.email,
      phone: tenant.phone,
      tenantId: tenant.id,
    });
    return { body: success(tenant), status: 201 };
  });

  registry.register('POST', '/api/v1/tenants/:tenantId/kyc', (context) => {
    const user = requiredUser(context);
    if (!user) return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    if (user.role === 'manager' && !context.db.get('properties').some((property) => property.managerIds.includes(user.id) && property.id === context.db.get('tenants').find((tenant) => tenant.id === context.params['tenantId'])?.propertyId)) {
      return { body: failure({ code: 'FORBIDDEN', message: 'Tenant is outside your scope.' }), status: 403 };
    }
    const tenant = context.db.get('tenants').find((item) => item.id === context.params['tenantId']);
    if (!tenant) return { body: failure({ code: 'NOT_FOUND', message: 'Tenant not found.' }), status: 404 };
    if (user.role === 'tenant' && user.tenantId !== tenant.id) return { body: failure({ code: 'FORBIDDEN', message: 'You can submit documents only for your own tenant profile.' }), status: 403 };
    if (user.role === 'manager' || user.role === 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Use document review endpoints.' }), status: 403 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const type = typeof body['type'] === 'string' ? body['type'] : '';
    const fileName = typeof body['fileName'] === 'string' ? body['fileName'] : '';
    if (!['id_proof', 'address_proof', 'photo', 'institution_or_employer_id'].includes(type) || !fileName) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Document metadata is required.', fields: { document: 'Choose a document type and file.' } }), status: 422 };
    }
    const document = { id: `kyc_${Date.now().toString(36)}`, type: type as KycDocument['type'], fileName, status: 'pending' as const };
    const updated: Tenant = { ...tenant, documents: [...tenant.documents, document], kycStatus: 'pending' };
    context.db.replace('tenants', context.db.get('tenants').map((item) => item.id === updated.id ? updated : item));
    context.db.insert('notifications', { id: `notif_kyc_${updated.id}_${Date.now()}`, recipientUserId: user.id, type: 'tenant.kyc_submitted', title: 'KYC documents submitted', body: `${updated.fullName} submitted ${fileName}.`, entityRef: { kind: 'tenant', id: updated.id }, createdAt: new Date().toISOString() });
    return { body: success(updated), status: 201 };
  });

  registry.register('PATCH', '/api/v1/tenants/:tenantId/kyc/:documentId', (context) => {
    const user = requiredUser(context);
    if (!user || (user.role !== 'admin' && user.role !== 'manager')) return { body: failure({ code: 'FORBIDDEN', message: 'KYC review access is required.' }), status: 403 };
    const tenant = context.db.get('tenants').find((item) => item.id === context.params['tenantId']);
    if (!tenant) return { body: failure({ code: 'NOT_FOUND', message: 'Tenant not found.' }), status: 404 };
    if (user.role === 'manager' && !context.db.get('properties').some((property) => property.managerIds.includes(user.id) && property.id === tenant.propertyId)) {
      return { body: failure({ code: 'FORBIDDEN', message: 'Tenant is outside your scope.' }), status: 403 };
    }
    const body = isRecord(context.request.body) ? context.request.body : {};
    const status = body['status'];
    if (status !== 'verified' && status !== 'rejected') return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid document status.', fields: { status: 'Verify or reject the document.' } }), status: 422 };
    const note = typeof body['note'] === 'string' ? body['note'].trim() : '';
    if (status === 'rejected' && !note) return { body: failure({ code: 'VALIDATION_FAILED', message: 'A rejection note is required.', fields: { note: 'Explain why the document was rejected.' } }), status: 422 };
    const documents = tenant.documents.map((document) => document.id === context.params['documentId']
      ? { ...document, status: status as KycDocument['status'], reviewedBy: user.id, reviewNote: note || undefined }
      : document);
    if (!documents.some((document) => document.id === context.params['documentId'])) return { body: failure({ code: 'NOT_FOUND', message: 'KYC document not found.' }), status: 404 };
    let kycStatus: Tenant['kycStatus'] = 'not_submitted';
    if (documents.length) {
      if (documents.some((document) => document.status === 'rejected')) kycStatus = 'rejected';
      else if (documents.every((document) => document.status === 'verified')) kycStatus = 'verified';
      else kycStatus = 'pending';
    }
    const updated: Tenant = { ...tenant, documents, kycStatus };
    context.db.replace('tenants', context.db.get('tenants').map((item) => item.id === updated.id ? updated : item));
    const tenantUser = context.db.get('users').find((candidate) => candidate.tenantId === updated.id);
    if (tenantUser) context.db.insert('notifications', { id: `notif_kyc_review_${updated.id}_${Date.now()}`, recipientUserId: tenantUser.id, type: 'tenant.kyc_reviewed', title: `KYC ${status}`, body: status === 'verified' ? 'A KYC document was verified.' : `A KYC document was rejected: ${note}`, entityRef: { kind: 'tenant', id: updated.id }, createdAt: new Date().toISOString() });
    return { body: success(updated), status: 200 };
  });

  function allocationTenantAndBed(context: MockHandlerContext, tenantId: string, bedId: string) {
    const tenant = context.db.get('tenants').find((item) => item.id === tenantId);
    const bed = context.db.get('beds').find((item) => item.id === bedId);
    const room = bed ? context.db.get('rooms').find((item) => item.id === bed.roomId) : undefined;
    const floor = room ? context.db.get('floors').find((item) => item.id === room.floorId) : undefined;
    return { tenant, bed, room, floor };
  }

  registry.register('POST', '/api/v1/tenants/:tenantId/allocations', (context) => {
    const user = requiredUser(context);
    if (!user || (user.role !== 'admin' && user.role !== 'manager')) return { body: failure({ code: 'FORBIDDEN', message: 'Allocation access is required.' }), status: 403 };
    const tenantId = context.params['tenantId'];
    const body = isRecord(context.request.body) ? context.request.body : {};
    const bedId = typeof body['bedId'] === 'string' ? body['bedId'] : '';
    const { tenant, bed, room, floor } = allocationTenantAndBed(context, tenantId, bedId);
    if (!tenant) return { body: failure({ code: 'NOT_FOUND', message: 'Tenant not found.' }), status: 404 };
    if (user.role === 'manager' && !context.db.get('properties').some((property) => property.managerIds.includes(user.id) && property.id === tenant.propertyId)) {
      return { body: failure({ code: 'FORBIDDEN', message: 'Tenant is outside your scope.' }), status: 403 };
    }
    const fields: Record<string, string> = {};
    if (!bed) fields['bedId'] = 'Select a bed.';
    if (bed && bed.status !== 'available') fields['bedStatus'] = 'Bed must be available.';
    if (bed && bed.propertyId !== tenant.propertyId) fields['propertyId'] = 'Bed and tenant properties must match.';
    if (tenant.status === 'checked_out') fields['tenantStatus'] = 'Checked-out tenants cannot be assigned.';
    if (tenant.kycStatus !== 'verified') fields['kycStatus'] = 'Tenant KYC must be verified.';
    if (context.db.get('allocations').some((allocation) => allocation.tenantId === tenant.id && allocation.status === 'active')) fields['allocation'] = 'Tenant already has an active allocation.';
    if (room?.status !== 'active') fields['roomStatus'] = 'Bed room must be active.';
    if (floor?.status !== 'active') fields['floorStatus'] = 'Bed floor must be active.';
    if (Object.keys(fields).length) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check allocation fields.', fields }), status: 422 };
    const pkg = bed?.packageId ? context.db.get('packages').find((item) => item.id === bed.packageId) : undefined;
    if (!pkg) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Select a bed with a package.', fields: { packageId: 'Bed package is required.' } }), status: 422 };
    const allocation: Allocation = {
      id: `alloc_${Date.now().toString(36)}_${tenant.id}`,
      tenantId: tenant.id,
      propertyId: tenant.propertyId,
      bedId: bed!.id,
      startDate: new Date().toISOString(),
      status: 'active',
      packageSnapshot: {
        packageId: pkg.id,
        name: pkg.name,
        monthlyRent: pkg.monthlyRent,
        deposit: pkg.deposit,
        inclusions: [...pkg.inclusions],
        gstApplicable: pkg.gstApplicable,
      },
      deposit: { amount: pkg.deposit, status: body['depositPaid'] === true ? 'paid' : 'pending' },
    };
    context.db.insert('allocations', allocation);
    context.db.replace('beds', context.db.get('beds').map((item) => item.id === bed!.id ? { ...item, status: 'occupied' as const } : item));
    context.db.replace('tenants', context.db.get('tenants').map((item) => item.id === tenant.id ? { ...item, status: 'active' as const } : item));
    const tenantUser = context.db.get('users').find((item) => item.tenantId === tenant.id);
    if (tenantUser) context.db.insert('notifications', { id: `notif_assign_${allocation.id}`, recipientUserId: tenantUser.id, type: 'allocation.assigned', title: 'Bed assigned', body: `Your bed ${bed!.label} is now allocated.`, entityRef: { kind: 'allocation', id: allocation.id }, createdAt: allocation.startDate });
    return { body: success(allocation), status: 201 };
  });

  registry.register('PATCH', '/api/v1/tenants/:tenantId/allocations/current', (context) => {
    const user = requiredUser(context);
    if (!user || (user.role !== 'admin' && user.role !== 'manager')) return { body: failure({ code: 'FORBIDDEN', message: 'Allocation access is required.' }), status: 403 };
    const tenantId = context.params['tenantId'];
    const tenant = context.db.get('tenants').find((item) => item.id === tenantId);
    if (!tenant) return { body: failure({ code: 'NOT_FOUND', message: 'Tenant not found.' }), status: 404 };
    const current = context.db.get('allocations').find((allocation) => allocation.tenantId === tenantId && allocation.status === 'active');
    if (!current) return { body: failure({ code: 'CONFLICT', message: 'Tenant has no active allocation.', fields: { allocation: 'Only an active allocation can be moved.' } }), status: 409 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const targetId = typeof body['bedId'] === 'string' ? body['bedId'] : '';
    const target = context.db.get('beds').find((bed) => bed.id === targetId);
    if (!target) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Select a target bed.', fields: { bedId: 'Target bed is required.' } }), status: 422 };
    if (target.status !== 'available') return { body: failure({ code: 'VALIDATION_FAILED', message: 'Target bed is not available.', fields: { bedStatus: 'Target bed must be available.' } }), status: 422 };
    if (target.propertyId !== tenant.propertyId) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Target bed is outside the tenant property.', fields: { propertyId: 'Bed and tenant properties must match.' } }), status: 422 };
    const now = new Date().toISOString();
    const transferred: Allocation = { ...current, status: 'transferred', endDate: now };
    const next: Allocation = { ...current, id: `alloc_${Date.now().toString(36)}_${tenant.id}`, bedId: target.id, startDate: now, status: 'active', endDate: undefined };
    context.db.replace('allocations', context.db.get('allocations').map((allocation) => allocation.id === current.id ? transferred : allocation).concat(next));
    context.db.replace('beds', context.db.get('beds').map((bed) => bed.id === current.bedId ? { ...bed, status: 'available' as const } : bed.id === target.id ? { ...bed, status: 'occupied' as const } : bed));
    const tenantUser = context.db.get('users').find((item) => item.tenantId === tenant.id);
    if (tenantUser) context.db.insert('notifications', { id: `notif_move_${next.id}`, recipientUserId: tenantUser.id, type: 'allocation.moved', title: 'Bed moved', body: `Your allocation moved to bed ${target.label}.`, entityRef: { kind: 'allocation', id: next.id }, createdAt: now });
    return { body: success(next), status: 200 };
  });

  registry.register('PATCH', '/api/v1/tenants/:tenantId/allocations/checkout', (context) => {
    const user = requiredUser(context);
    if (!user || (user.role !== 'admin' && user.role !== 'manager')) return { body: failure({ code: 'FORBIDDEN', message: 'Allocation access is required.' }), status: 403 };
    const tenantId = context.params['tenantId'];
    const tenant = context.db.get('tenants').find((item) => item.id === tenantId);
    if (!tenant) return { body: failure({ code: 'NOT_FOUND', message: 'Tenant not found.' }), status: 404 };
    const current = context.db.get('allocations').find((allocation) => allocation.tenantId === tenantId && allocation.status === 'active');
    if (!current) return { body: failure({ code: 'CONFLICT', message: 'Tenant has no active allocation.', fields: { allocation: 'Only an active allocation can be checked out.' } }), status: 409 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const dues = context.db.get('bills').filter((bill) => bill.tenantId === tenantId).reduce((total, bill) => total + Math.max(0, bill.total - bill.paid), 0);
    const fields: Record<string, string> = {};
    if (dues > 0 && body['confirmDues'] !== true) fields['dues'] = 'Confirm that dues have been handled before check-out.';
    if (current.deposit.status === 'pending') fields['depositStatus'] = 'Deposit status must be updated before check-out.';
    if (Object.keys(fields).length) return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check-out requires confirmation.', fields }), status: 422 };
    const now = new Date().toISOString();
    const ended: Allocation = { ...current, status: 'ended', endDate: now };
    context.db.replace('allocations', context.db.get('allocations').map((allocation) => allocation.id === current.id ? ended : allocation));
    context.db.replace('beds', context.db.get('beds').map((bed) => bed.id === current.bedId ? { ...bed, status: body['moveToMaintenance'] === true ? 'maintenance' as const : 'available' as const } : bed));
    context.db.replace('tenants', context.db.get('tenants').map((item) => item.id === tenant.id ? { ...item, status: 'checked_out' as const } : item));
    const tenantUser = context.db.get('users').find((item) => item.tenantId === tenant.id);
    if (tenantUser) context.db.insert('notifications', { id: `notif_checkout_${ended.id}`, recipientUserId: tenantUser.id, type: 'allocation.checked_out', title: 'Checked out', body: 'Your allocation has ended.', entityRef: { kind: 'allocation', id: ended.id }, createdAt: now });
    return { body: success(ended), status: 200 };
  });

  registry.register('PATCH', '/api/v1/tenants/:tenantId/allocations/deposit', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const tenantId = context.params['tenantId'];
    const current = context.db.get('allocations').find((allocation) => allocation.tenantId === tenantId && allocation.status === 'active');
    if (!current) return { body: failure({ code: 'CONFLICT', message: 'Tenant has no active allocation.' }), status: 409 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const status = body['status'];
    if (status !== 'pending' && status !== 'paid' && status !== 'refunded') return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid deposit status.', fields: { status: 'Use pending, paid or refunded.' } }), status: 422 };
    const updated: Allocation = { ...current, deposit: { ...current.deposit, status } };
    context.db.replace('allocations', context.db.get('allocations').map((allocation) => allocation.id === current.id ? updated : allocation));
    return { body: success(updated), status: 200 };
  });

  registry.register('GET', '/api/v1/change-requests', (context) => {
    const user = requiredUser(context);
    if (!user || (user.role !== 'admin' && user.role !== 'manager')) return { body: failure({ code: 'FORBIDDEN', message: 'Approval access is required.' }), status: 403 };
    let requests = context.db.get('changeRequests');
    if (user.role === 'admin') {
      requests = requests.filter((request) => scopedProperties(context).some((property) => property.id === request.propertyId));
    } else {
      requests = requests.filter((request) => request.requestedBy === user.id);
    }
    const statusFilter = context.query.filters['status'];
    const propertyFilter = context.query.filters['property'];
    const typeFilter = context.query.filters['type'];
    const requesterFilter = context.query.filters['requester'];
    const dateFilter = context.query.filters['date'];
    requests = requests.filter((request) =>
      (!statusFilter
        || (statusFilter === 'decided' ? ['approved', 'rejected', 'withdrawn'].includes(request.status) : request.status === statusFilter))
      && (!propertyFilter || request.propertyId === propertyFilter)
      && (!typeFilter || request.type === typeFilter)
      && (!requesterFilter || request.requestedBy === requesterFilter)
      && (!dateFilter || request.createdAt.slice(0, 10) === dateFilter));
    const page = applyListQuery(requests, context.query, {
      sorters: {
        createdAt: (left, right) => left.createdAt.localeCompare(right.createdAt),
        status: (left, right) => left.status.localeCompare(right.status),
      },
    });
    return { body: success(page.data, page.meta), status: 200 };
  });

  registry.register('GET', '/api/v1/change-requests/mine', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'manager') return { body: failure({ code: 'FORBIDDEN', message: 'Manager access is required.' }), status: 403 };
    const requests = context.db.get('changeRequests').filter((request) => request.requestedBy === user.id);
    const statusFilter = context.query.filters['status'];
    const filtered = statusFilter ? requests.filter((request) => request.status === statusFilter) : requests;
    const page = applyListQuery(filtered, context.query);
    return { body: success(page.data, page.meta), status: 200 };
  });

  function approvalNotification(context: MockHandlerContext, request: ChangeRequest, title: string, body: string): void {
    context.db.insert('notifications', {
      id: `notif_${request.id}_${request.requestedBy}_${Date.now()}`,
      recipientUserId: request.requestedBy,
      type: 'change_request.decided',
      title,
      body,
      entityRef: { kind: 'change_request', id: request.id },
      createdAt: new Date().toISOString(),
    });
  }

  registry.register('PATCH', '/api/v1/change-requests/:requestId/approve', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const requests = context.db.get('changeRequests');
    const existing = requests.find((request) => request.id === context.params['requestId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Change request not found.' }), status: 404 };
    if (existing.status !== 'pending') return { body: failure({ code: 'CONFLICT', message: 'Only pending requests can be approved.' }), status: 409 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const packageId = typeof body['packageId'] === 'string' ? body['packageId'] : undefined;
    const now = new Date().toISOString();
    const updated: ChangeRequest = { ...existing, status: 'approved', reviewedBy: user.id, decidedAt: now };

    if (existing.type === 'add_floor') {
      context.db.replace('floors', context.db.get('floors').map((floor) => existing.createdEntityIds.includes(floor.id) ? { ...floor, status: 'active' as const } : floor));
    } else if (existing.type === 'add_room') {
      context.db.replace('rooms', context.db.get('rooms').map((room) => existing.createdEntityIds.includes(room.id) ? { ...room, status: 'active' as const, defaultPackageId: packageId ?? room.defaultPackageId } : room));
      context.db.replace('beds', context.db.get('beds').map((bed) => existing.createdEntityIds.includes(bed.id) ? { ...bed, status: 'available' as const, packageId: packageId ?? bed.packageId } : bed));
    } else if (existing.type === 'add_bed') {
      context.db.replace('beds', context.db.get('beds').map((bed) => existing.createdEntityIds.includes(bed.id) ? { ...bed, status: 'available' as const, packageId: packageId ?? bed.packageId } : bed));
    }
    context.db.replace('changeRequests', requests.map((request) => request.id === updated.id ? updated : request));
    context.db.insert('auditEvents', { id: `audit_${updated.id}_${Date.now()}`, actorId: user.id, action: 'change_request.approved', entityRef: { kind: 'change_request', id: updated.id }, summary: `Approved ${existing.type} request`, at: now });
    approvalNotification(context, updated, 'Change request approved', `Your ${existing.type.replace('add_', 'add ')} request was approved.`);
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/change-requests/:requestId/reject', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'admin') return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required.' }), status: 403 };
    const requests = context.db.get('changeRequests');
    const existing = requests.find((request) => request.id === context.params['requestId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Change request not found.' }), status: 404 };
    if (existing.status !== 'pending') return { body: failure({ code: 'CONFLICT', message: 'Only pending requests can be rejected.' }), status: 409 };
    const body = isRecord(context.request.body) ? context.request.body : {};
    const reason = typeof body['reason'] === 'string' ? body['reason'].trim() : '';
    if (!reason) return { body: failure({ code: 'VALIDATION_FAILED', message: 'A rejection reason is required.', fields: { reason: 'Rejection reason is required.' } }), status: 422 };
    const now = new Date().toISOString();
    const updated: ChangeRequest = { ...existing, status: 'rejected', reviewedBy: user.id, reviewNote: reason, decidedAt: now };
    if (existing.type === 'add_floor') context.db.replace('floors', context.db.get('floors').map((floor) => existing.createdEntityIds.includes(floor.id) ? { ...floor, status: 'rejected' as const } : floor));
    if (existing.type === 'add_room') {
      context.db.replace('rooms', context.db.get('rooms').map((room) => existing.createdEntityIds.includes(room.id) ? { ...room, status: 'rejected' as const } : room));
      context.db.replace('beds', context.db.get('beds').map((bed) => existing.createdEntityIds.includes(bed.id) ? { ...bed, status: 'rejected' as const } : bed));
    }
    if (existing.type === 'add_bed') context.db.replace('beds', context.db.get('beds').map((bed) => existing.createdEntityIds.includes(bed.id) ? { ...bed, status: 'rejected' as const } : bed));
    context.db.replace('changeRequests', requests.map((request) => request.id === updated.id ? updated : request));
    context.db.insert('auditEvents', { id: `audit_${updated.id}_${Date.now()}`, actorId: user.id, action: 'change_request.rejected', entityRef: { kind: 'change_request', id: updated.id }, summary: `Rejected ${existing.type} request: ${reason}`, at: now });
    approvalNotification(context, updated, 'Change request rejected', `Your request was rejected: ${reason}`);
    return { body: success(updated), status: 200 };
  });

  registry.register('PATCH', '/api/v1/change-requests/:requestId/withdraw', (context) => {
    const user = requiredUser(context);
    if (!user || user.role !== 'manager') return { body: failure({ code: 'FORBIDDEN', message: 'Manager access is required.' }), status: 403 };
    const requests = context.db.get('changeRequests');
    const existing = requests.find((request) => request.id === context.params['requestId']);
    if (!existing) return { body: failure({ code: 'NOT_FOUND', message: 'Change request not found.' }), status: 404 };
    if (existing.requestedBy !== user.id) return { body: failure({ code: 'FORBIDDEN', message: 'You can withdraw only your own requests.' }), status: 403 };
    if (existing.status !== 'pending') return { body: failure({ code: 'CONFLICT', message: 'Only pending requests can be withdrawn.' }), status: 409 };
    const now = new Date().toISOString();
    const updated: ChangeRequest = { ...existing, status: 'withdrawn', decidedAt: now };
    if (existing.type === 'add_floor') context.db.replace('floors', context.db.get('floors').map((floor) => existing.createdEntityIds.includes(floor.id) ? { ...floor, status: 'rejected' as const } : floor));
    if (existing.type === 'add_room') {
      context.db.replace('rooms', context.db.get('rooms').map((room) => existing.createdEntityIds.includes(room.id) ? { ...room, status: 'rejected' as const } : room));
      context.db.replace('beds', context.db.get('beds').map((bed) => existing.createdEntityIds.includes(bed.id) ? { ...bed, status: 'rejected' as const } : bed));
    }
    if (existing.type === 'add_bed') context.db.replace('beds', context.db.get('beds').map((bed) => existing.createdEntityIds.includes(bed.id) ? { ...bed, status: 'rejected' as const } : bed));
    context.db.replace('changeRequests', requests.map((request) => request.id === updated.id ? updated : request));
    context.db.insert('auditEvents', { id: `audit_${updated.id}_${Date.now()}`, actorId: user.id, action: 'change_request.withdrawn', entityRef: { kind: 'change_request', id: updated.id }, summary: `Withdrew ${existing.type} request`, at: now });
    return { body: success(updated), status: 200 };
  });
}
