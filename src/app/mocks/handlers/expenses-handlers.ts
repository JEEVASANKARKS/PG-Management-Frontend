import { failure, success } from '@core/http';
import { Expense, Property } from '@core/models';
import { formatInr, periodFromDate } from '@core/utils';
import { applyListQuery } from '../http/list-helper';
import { MockHandlerContext, MockRouteRegistry } from '../http/route-registry';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isExpensesEnabled(context: MockHandlerContext, property: Property): boolean {
  const workspace = context.db.get('workspaces')[0];
  return Boolean(workspace?.featureCatalog.expenses && property.features.expenses);
}

function resolveScope(context: MockHandlerContext): {
  enabled?: Property[];
  enabledNames: string[];
  excludedCount: number;
  error?: { status: number; body: ReturnType<typeof failure> };
} {
  const all = context.db.get('properties');
  const enabled = all.filter((property) => isExpensesEnabled(context, property));
  const requestedPropertyId = context.query.propertyId ?? context.query.filters['propertyId'];

  if (requestedPropertyId && requestedPropertyId !== 'all') {
    const target = all.find((property) => property.id === requestedPropertyId);
    if (!target || !isExpensesEnabled(context, target)) {
      return {
        enabledNames: enabled.map((property) => property.name),
        excludedCount: Math.max(0, all.length - enabled.length),
        error: { status: 404, body: failure({ code: 'FEATURE_DISABLED', message: 'Expenses is disabled for this property.' }) },
      };
    }
    return {
      enabled: [target],
      enabledNames: enabled.map((property) => property.name),
      excludedCount: Math.max(0, all.length - enabled.length),
    };
  }

  if (enabled.length === 0) {
    return {
      enabledNames: [],
      excludedCount: all.length,
      error: { status: 404, body: failure({ code: 'FEATURE_DISABLED', message: 'Expenses is disabled for the current scope.' }) },
    };
  }

  return {
    enabled,
    enabledNames: enabled.map((property) => property.name),
    excludedCount: Math.max(0, all.length - enabled.length),
  };
}

function csvCell(value: string): string {
  const escaped = value.replaceAll('"', '""');
  return `"${escaped}"`;
}

export function registerExpensesHandlers(registry: MockRouteRegistry): void {
  registry.register('GET', '/api/v1/expenses', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'admin') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required for expenses.' }), status: 403 };
    }

    const scope = resolveScope(context);
    if (scope.error || !scope.enabled) return scope.error!;

    const targetIds = new Set(scope.enabled.map((property) => property.id));
    const propertyMap = new Map(scope.enabled.map((property) => [property.id, property]));

    const allExpenses = context.db.get('expenses')
      .filter((expense) => targetIds.has(expense.propertyId))
      .sort((left, right) => right.date.localeCompare(left.date));

    const summaryPeriod = context.query.filters['period'] || periodFromDate(new Date());
    const periodExpenses = allExpenses.filter((item) => item.date.slice(0, 7) === summaryPeriod);
    const periodCollections = context.db.get('bills')
      .filter((bill) => targetIds.has(bill.propertyId) && bill.status !== 'void' && bill.period === summaryPeriod)
      .reduce((sum, bill) => sum + bill.paid, 0);
    const periodExpenseTotal = periodExpenses.reduce((sum, item) => sum + item.amount, 0);

    const enriched = allExpenses.map((expense) => ({
      ...expense,
      propertyName: propertyMap.get(expense.propertyId)?.name ?? expense.propertyId,
      dateLabel: expense.date.slice(0, 10),
      formattedAmount: formatInr(expense.amount),
    }));

    const page = applyListQuery(enriched, context.query, {
      search: (item) => `${item.category} ${item.vendor ?? ''} ${item.note ?? ''} ${item.propertyName}`,
      filters: {
        category: (item, value) => item.category === value,
        period: (item, value) => item.date.slice(0, 7) === value,
        propertyId: (item, value) => item.propertyId === value,
      },
      sorters: {
        dateLabel: (left, right) => right.date.localeCompare(left.date),
        category: (left, right) => left.category.localeCompare(right.category),
        amount: (left, right) => left.amount - right.amount,
      },
    });

    const categories = Array.from(new Set(allExpenses.map((item) => item.category))).sort();

    return {
      body: {
        ...success(page.data, page.meta),
        monthlySummary: {
          period: summaryPeriod,
          collections: periodCollections,
          expenses: periodExpenseTotal,
          net: periodCollections - periodExpenseTotal,
        },
        categories,
        enabledPropertyNames: scope.enabledNames,
        excludedCount: scope.excludedCount,
      } as ReturnType<typeof success>,
      status: 200,
    };
  });

  registry.register('POST', '/api/v1/expenses', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'admin') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required for expenses.' }), status: 403 };
    }

    const body = isRecord(context.request.body) ? context.request.body : {};
    const propertyId = typeof body['propertyId'] === 'string' ? body['propertyId'] : '';
    const category = typeof body['category'] === 'string' ? body['category'].trim() : '';
    const amount = typeof body['amount'] === 'number' ? Math.round(body['amount']) : 0;
    const date = typeof body['date'] === 'string' ? body['date'].trim() : '';
    const vendor = typeof body['vendor'] === 'string' ? body['vendor'].trim() : '';
    const note = typeof body['note'] === 'string' ? body['note'].trim() : '';

    const property = context.db.get('properties').find((item) => item.id === propertyId);
    if (!property || !isExpensesEnabled(context, property)) {
      return { body: failure({ code: 'FEATURE_DISABLED', message: 'Expenses is disabled for this property.' }), status: 404 };
    }

    const fields: Record<string, string> = {};
    if (!category) fields['category'] = 'Select a category.';
    if (amount <= 0) fields['amount'] = 'Enter an amount greater than 0.';
    if (!date) fields['date'] = 'Expense date is required.';
    if (Object.keys(fields).length > 0) {
      return { body: failure({ code: 'VALIDATION_FAILED', message: 'Check expense fields.', fields }), status: 422 };
    }

    const created: Expense = {
      id: `exp_${Date.now().toString(36)}`,
      propertyId,
      category,
      amount,
      date,
      ...(vendor ? { vendor } : {}),
      ...(note ? { note } : {}),
    };

    context.db.insert('expenses', created);
    context.db.insert('auditEvents', {
      id: `audit_${created.id}`,
      actorId: user.id,
      action: 'expense.logged',
      entityRef: { kind: 'expense', id: created.id },
      summary: `Logged ${category} expense (${formatInr(amount)}) for ${property.name}`,
      at: new Date().toISOString(),
    });

    return { body: success(created), status: 201 };
  });

  registry.register('GET', '/api/v1/expenses/export', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'admin') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required for expenses.' }), status: 403 };
    }

    const scope = resolveScope(context);
    if (scope.error || !scope.enabled) return scope.error!;

    const targetIds = new Set(scope.enabled.map((property) => property.id));
    const propertyMap = new Map(scope.enabled.map((property) => [property.id, property]));
    const categoryFilter = context.query.filters['category'];
    const periodFilter = context.query.filters['period'];
    const search = context.query.q?.toLocaleLowerCase();

    const rows = context.db.get('expenses')
      .filter((expense) => targetIds.has(expense.propertyId))
      .filter((expense) => !categoryFilter || expense.category === categoryFilter)
      .filter((expense) => !periodFilter || expense.date.slice(0, 7) === periodFilter)
      .filter((expense) => {
        if (!search) return true;
        const propName = propertyMap.get(expense.propertyId)?.name ?? '';
        return `${expense.category} ${expense.vendor ?? ''} ${expense.note ?? ''} ${propName}`.toLocaleLowerCase().includes(search);
      })
      .sort((left, right) => right.date.localeCompare(left.date));

    const header = ['Date', 'Property', 'Category', 'Vendor', 'Amount (INR)', 'Note'].map(csvCell).join(',');
    const lines = rows.map((row) =>
      [
        row.date.slice(0, 10),
        propertyMap.get(row.propertyId)?.name ?? row.propertyId,
        row.category,
        row.vendor ?? '',
        (row.amount / 100).toFixed(2),
        row.note ?? '',
      ].map(csvCell).join(','),
    );

    const csv = [header, ...lines].join('\n');
    const fileName = `expenses-${periodFilter || 'all'}.csv`;
    return { body: success({ csv, fileName }), status: 200 };
  });
}
