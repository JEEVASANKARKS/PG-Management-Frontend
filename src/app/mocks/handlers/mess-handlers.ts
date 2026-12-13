import { failure, success } from '@core/http';
import {
  DEFAULT_MESS_TIMINGS,
  MenuDay,
  MessMenuResponse,
  MessTimings,
  Property,
  PropertyMessSchedule,
} from '@core/models';
import { MockHandlerContext, MockRouteRegistry } from '../http/route-registry';

const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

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

function isMessEnabled(context: MockHandlerContext, property: Property): boolean {
  const workspace = context.db.get('workspaces')[0];
  return Boolean(workspace?.featureCatalog.mess && property.features.mess);
}

function buildSchedule(context: MockHandlerContext, property: Property): PropertyMessSchedule {
  const existingDays = context.db.get('menus').filter((item) => item.propertyId === property.id);
  const byWeekday = new Map(existingDays.map((day) => [day.weekday, day]));
  const days: MenuDay[] = WEEKDAY_ORDER.map((weekday) => {
    const found = byWeekday.get(weekday);
    if (found) return found;
    return {
      id: `menu_${property.code.toLowerCase()}_${weekday + 1}`,
      propertyId: property.id,
      weekday,
      meals: {
        breakfast: 'Not set',
        lunch: 'Not set',
        snacks: 'Not set',
        dinner: 'Not set',
      },
    };
  });
  return {
    propertyId: property.id,
    propertyName: property.name,
    propertyCode: property.code,
    timings: property.messTimings ?? { ...DEFAULT_MESS_TIMINGS },
    days,
  };
}

function validateMeals(body: Record<string, unknown>): { meals?: MenuDay['meals']; fields?: Record<string, string> } {
  const fields: Record<string, string> = {};
  const breakfast = typeof body['breakfast'] === 'string' ? body['breakfast'].trim() : '';
  const lunch = typeof body['lunch'] === 'string' ? body['lunch'].trim() : '';
  const snacks = typeof body['snacks'] === 'string' ? body['snacks'].trim() : '';
  const dinner = typeof body['dinner'] === 'string' ? body['dinner'].trim() : '';
  if (!breakfast) fields['breakfast'] = 'Breakfast menu is required.';
  if (!lunch) fields['lunch'] = 'Lunch menu is required.';
  if (!snacks) fields['snacks'] = 'Snacks menu is required.';
  if (!dinner) fields['dinner'] = 'Dinner menu is required.';
  if (Object.keys(fields).length > 0) return { fields };
  return { meals: { breakfast, lunch, snacks, dinner } };
}

function validateTimings(body: Record<string, unknown>): { timings?: MessTimings; fields?: Record<string, string> } {
  const fields: Record<string, string> = {};
  const breakfast = typeof body['breakfast'] === 'string' ? body['breakfast'].trim() : '';
  const lunch = typeof body['lunch'] === 'string' ? body['lunch'].trim() : '';
  const snacks = typeof body['snacks'] === 'string' ? body['snacks'].trim() : '';
  const dinner = typeof body['dinner'] === 'string' ? body['dinner'].trim() : '';
  if (!breakfast) fields['breakfast'] = 'Breakfast timing is required.';
  if (!lunch) fields['lunch'] = 'Lunch timing is required.';
  if (!snacks) fields['snacks'] = 'Snacks timing is required.';
  if (!dinner) fields['dinner'] = 'Dinner timing is required.';
  if (Object.keys(fields).length > 0) return { fields };
  return { timings: { breakfast, lunch, snacks, dinner } };
}

export function registerMessHandlers(registry: MockRouteRegistry): void {
  registry.register('GET', '/api/v1/mess', (context) => {
    if (!context.currentUser) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }

    const accessible = scopedProperties(context);
    const enabled = accessible.filter((property) => isMessEnabled(context, property));
    const requestedPropertyId = context.query.propertyId ?? context.query.filters['propertyId'];

    if (requestedPropertyId && requestedPropertyId !== 'all') {
      const target = accessible.find((property) => property.id === requestedPropertyId);
      if (!target || !isMessEnabled(context, target)) {
        return { body: failure({ code: 'FEATURE_DISABLED', message: 'Mess is disabled for this property.' }), status: 404 };
      }
      const response: MessMenuResponse = {
        properties: [buildSchedule(context, target)],
        enabledPropertyNames: enabled.map((property) => property.name),
        excludedCount: Math.max(0, accessible.length - enabled.length),
      };
      return { body: success(response), status: 200 };
    }

    if (enabled.length === 0) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Mess is disabled for the current scope.' }), status: 404 };
    }

    const response: MessMenuResponse = {
      properties: enabled.map((property) => buildSchedule(context, property)),
      enabledPropertyNames: enabled.map((property) => property.name),
      excludedCount: Math.max(0, accessible.length - enabled.length),
    };
    return { body: success(response), status: 200 };
  });

  registry.register('PUT', '/api/v1/mess/:propertyId/days/:weekday', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'admin') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Only admins can update the mess menu.' }), status: 403 };
    }

    const property = context.db.get('properties').find((item) => item.id === context.params['propertyId']);
    if (!property || !isMessEnabled(context, property)) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Mess is disabled for this property.' }), status: 404 };
    }

    const weekday = Number(context.params['weekday']);
    if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Invalid weekday.', fields: { weekday: 'Use 0–6.' } }), status: 422 };
    }

    const body = isRecord(context.request.body) ? context.request.body : {};
    const validated = validateMeals(body);
    if (!validated.meals) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the meal fields.', fields: validated.fields }), status: 422 };
    }

    const menus = context.db.get('menus');
    const existing = menus.find((item) => item.propertyId === property.id && item.weekday === weekday);
    const updated: MenuDay = existing
      ? { ...existing, meals: validated.meals }
      : { id: `menu_${property.code.toLowerCase()}_${weekday + 1}`, propertyId: property.id, weekday, meals: validated.meals };

    if (existing) {
      context.db.replace('menus', menus.map((item) => (item.id === updated.id ? updated : item)));
    } else {
      context.db.insert('menus', updated);
    }

    context.db.insert('auditEvents', {
      id: `audit_mess_${property.id}_${weekday}_${Date.now()}`,
      actorId: user.id,
      action: 'mess.menu_updated',
      entityRef: { kind: 'property', id: property.id },
      summary: `Updated mess menu for ${property.name} (day ${weekday})`,
      at: new Date().toISOString(),
    });

    return { body: success(updated), status: 200 };
  });

  registry.register('PUT', '/api/v1/mess/:propertyId/timings', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'admin') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Only admins can update meal timings.' }), status: 403 };
    }

    const property = context.db.get('properties').find((item) => item.id === context.params['propertyId']);
    if (!property || !isMessEnabled(context, property)) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Mess is disabled for this property.' }), status: 404 };
    }

    const body = isRecord(context.request.body) ? context.request.body : {};
    const validated = validateTimings(body);
    if (!validated.timings) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check the meal timing fields.', fields: validated.fields }), status: 422 };
    }

    const updatedProperty: Property = { ...property, messTimings: validated.timings };
    context.db.replace('properties', context.db.get('properties').map((item) => (item.id === property.id ? updatedProperty : item)));

    context.db.insert('auditEvents', {
      id: `audit_mess_timings_${property.id}_${Date.now()}`,
      actorId: user.id,
      action: 'mess.timings_updated',
      entityRef: { kind: 'property', id: property.id },
      summary: `Updated mess timings for ${property.name}`,
      at: new Date().toISOString(),
    });

    return { body: success(validated.timings), status: 200 };
  });
}
