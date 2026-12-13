import { HttpRequest } from '@angular/common/http';

import { failure, success } from '@core/http';
import { FeatureKey, Inclusion, Package, Property } from '@core/models';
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
      .filter((floor) => floor.rooms.length > 0);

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
}
