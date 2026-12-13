import { failure, success } from '@core/http';
import {
  AdminSummaryReport,
  AuditEvent,
  BillStatus,
  COMPLAINT_CATEGORY_VALUES,
  ComplaintCategory,
  DEFAULT_MESS_TIMINGS,
  DuesAgingBucket,
  FeatureKey,
  ManagerDashboardSummary,
  Period,
  Property,
  TenantHomeSummary,
} from '@core/models';
import { formatInr, periodFromDate, relativeTime } from '@core/utils';
import { MockHandlerContext, MockRouteRegistry } from '../http/route-registry';

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const WEEKDAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  plumbing: 'Plumbing',
  electrical: 'Electrical',
  wifi: 'Wi-Fi',
  food: 'Food',
  carpentry: 'Carpentry',
  housekeeping: 'Housekeeping',
  other: 'Other',
};

const REQUEST_TYPE_LABELS: Record<'add_floor' | 'add_room' | 'add_bed', string> = {
  add_floor: 'Add floor',
  add_room: 'Add room',
  add_bed: 'Add bed',
};

function accessibleProperties(context: MockHandlerContext): Property[] {
  const user = context.currentUser;
  if (!user) return [];
  if (user.role === 'admin') return context.db.get('properties');
  if (user.role === 'manager') {
    return context.db.get('properties').filter((property) => user.assignedPropertyIds?.includes(property.id));
  }
  return [];
}

function recentPeriods(anchor: Date, count: number): { period: Period; label: string }[] {
  const result: { period: Period; label: string }[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const date = new Date(anchor.getFullYear(), anchor.getMonth() - offset, 1);
    const period = periodFromDate(date);
    result.push({ period, label: MONTH_SHORT[date.getMonth()] });
  }
  return result;
}

function activityTone(action: string): 'neutral' | 'brand' | 'success' | 'warning' | 'danger' {
  if (action.includes('approved') || action.includes('paid') || action.includes('verified')) return 'success';
  if (action.includes('rejected') || action.includes('void')) return 'danger';
  if (action.includes('request') || action.includes('warning')) return 'warning';
  if (action.includes('payment') || action.includes('allocation')) return 'brand';
  return 'neutral';
}

function formatActionLabel(action: string): string {
  return action
    .replaceAll('.', ' ')
    .replaceAll('_', ' ')
    .replace(/^\w/, (character) => character.toUpperCase());
}

function auditPropertyId(context: MockHandlerContext, event: AuditEvent): string | undefined {
  const { kind, id } = event.entityRef;
  if (kind === 'property') return id;
  if (kind === 'tenant') return context.db.get('tenants').find((item) => item.id === id)?.propertyId;
  if (kind === 'bill') return context.db.get('bills').find((item) => item.id === id)?.propertyId;
  if (kind === 'complaint') return context.db.get('complaints').find((item) => item.id === id)?.propertyId;
  if (kind === 'change_request') return context.db.get('changeRequests').find((item) => item.id === id)?.propertyId;
  if (kind === 'allocation') return context.db.get('allocations').find((item) => item.id === id)?.propertyId;
  return undefined;
}

export function registerReportHandlers(registry: MockRouteRegistry): void {
  registry.register('GET', '/api/v1/reports/summary', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role === 'tenant') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Summary reports are restricted to team roles.' }), status: 403 };
    }

    const scoped = accessibleProperties(context);
    const requestedPropertyId = context.query.propertyId ?? context.query.filters['propertyId'];
    let targetProperties = scoped;
    let resolvedPropertyId = 'all';

    if (requestedPropertyId && requestedPropertyId !== 'all') {
      const matched = scoped.find((property) => property.id === requestedPropertyId);
      if (!matched) {
        return { body: failure({ code: 'NOT_FOUND', message: 'Property not found in current scope.' }), status: 404 };
      }
      targetProperties = [matched];
      resolvedPropertyId = matched.id;
    }

    const propertyIds = new Set(targetProperties.map((property) => property.id));
    const propertyMap = new Map(targetProperties.map((property) => [property.id, property]));
    const usersMap = new Map(context.db.get('users').map((item) => [item.id, item]));
    const tenantsMap = new Map(context.db.get('tenants').map((item) => [item.id, item]));

    const now = new Date();
    const currentPeriod = periodFromDate(now);

    const beds = context.db.get('beds').filter((bed) => propertyIds.has(bed.propertyId));
    const occupiedBeds = beds.filter((bed) => bed.status === 'occupied').length;
    const vacantBeds = beds.filter((bed) => bed.status === 'available').length;
    const totalBeds = beds.length;
    const occupancyPercent = totalBeds === 0 ? 0 : Math.round((occupiedBeds / totalBeds) * 100);

    const bills = context.db.get('bills').filter((bill) => propertyIds.has(bill.propertyId) && bill.status !== 'void');
    const currentPeriodBills = bills.filter((bill) => bill.period === currentPeriod);
    const billedThisMonth = currentPeriodBills.reduce((sum, bill) => sum + bill.total, 0);
    const collectedThisMonth = currentPeriodBills.reduce((sum, bill) => sum + bill.paid, 0);
    const collectionRatePercent = billedThisMonth === 0 ? 0 : Math.round((collectedThisMonth / billedThisMonth) * 100);

    const unpaidBills = bills.filter((bill) => bill.status !== 'draft' && bill.total - bill.paid > 0);
    const outstandingDues = unpaidBills.reduce((sum, bill) => sum + (bill.total - bill.paid), 0);
    const overdueCount = unpaidBills.filter((bill) => bill.status === 'overdue').length;

    const complaints = context.db.get('complaints').filter((complaint) => propertyIds.has(complaint.propertyId));
    const openComplaints = complaints.filter((complaint) => complaint.status === 'open').length;
    const inProgressComplaints = complaints.filter((complaint) => complaint.status === 'in_progress').length;

    const pendingChangeRequests = context.db.get('changeRequests')
      .filter((request) => propertyIds.has(request.propertyId) && request.status === 'pending')
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));

    const occupancyByProperty = targetProperties.map((property) => {
      const propBeds = beds.filter((bed) => bed.propertyId === property.id);
      const propOccupied = propBeds.filter((bed) => bed.status === 'occupied').length;
      return {
        propertyId: property.id,
        propertyName: property.name,
        propertyCode: property.code,
        occupiedBeds: propOccupied,
        totalBeds: propBeds.length,
        occupancyPercent: propBeds.length === 0 ? 0 : Math.round((propOccupied / propBeds.length) * 100),
      };
    });

    const collections6Months = recentPeriods(now, 6).map(({ period, label }) => {
      const periodBills = bills.filter((bill) => bill.period === period);
      return {
        period,
        label,
        billed: periodBills.reduce((sum, bill) => sum + bill.total, 0),
        collected: periodBills.reduce((sum, bill) => sum + bill.paid, 0),
      };
    });

    const bucketDefs: { bucket: DuesAgingBucket['bucket']; label: string; min: number; max: number }[] = [
      { bucket: '0_30', label: '0–30 days', min: 0, max: 30 },
      { bucket: '31_60', label: '31–60 days', min: 31, max: 60 },
      { bucket: '61_90', label: '61–90 days', min: 61, max: 90 },
      { bucket: '90_plus', label: '90+ days', min: 91, max: Number.POSITIVE_INFINITY },
    ];
    const agingStats = bucketDefs.map((def) => ({ ...def, amount: 0, count: 0 }));

    const msPerDay = 86_400_000;
    for (const bill of unpaidBills) {
      const balance = Math.max(0, bill.total - bill.paid);
      const dueTime = new Date(bill.dueDate).getTime();
      const overdueDays = Math.max(0, Math.floor((now.getTime() - dueTime) / msPerDay));
      const targetBucket = agingStats.find((item) => overdueDays >= item.min && overdueDays <= item.max) ?? agingStats[0];
      targetBucket.amount += balance;
      targetBucket.count += 1;
    }
    const duesAging: DuesAgingBucket[] = agingStats.map(({ bucket, label, amount, count }) => ({
      bucket,
      label,
      amount,
      count,
      sharePercent: outstandingDues === 0 ? 0 : Math.round((amount / outstandingDues) * 100),
    }));

    const complaintsByCategory = COMPLAINT_CATEGORY_VALUES
      .map((category) => ({
        category,
        label: CATEGORY_LABELS[category],
        count: complaints.filter((complaint) => complaint.category === category).length,
      }))
      .filter((item) => item.count > 0)
      .sort((left, right) => right.count - left.count);

    const pendingApprovals = pendingChangeRequests.slice(0, 5).map((request) => {
      const labelValue = typeof request.payload['label'] === 'string'
        ? request.payload['label']
        : typeof request.payload['name'] === 'string'
          ? request.payload['name']
          : request.id;
      return {
        id: request.id,
        propertyId: request.propertyId,
        propertyName: propertyMap.get(request.propertyId)?.name ?? request.propertyId,
        type: request.type,
        typeLabel: REQUEST_TYPE_LABELS[request.type],
        summary: String(labelValue),
        requestedByName: usersMap.get(request.requestedBy)?.name ?? request.requestedBy,
        createdAt: request.createdAt,
      };
    });

    const overdueTenants = unpaidBills
      .map((bill) => {
        const balance = Math.max(0, bill.total - bill.paid);
        const overdueDays = Math.max(0, Math.floor((now.getTime() - new Date(bill.dueDate).getTime()) / msPerDay));
        const tenant = tenantsMap.get(bill.tenantId);
        return {
          bill,
          row: {
            tenantId: bill.tenantId,
            tenantName: tenant?.fullName ?? bill.tenantId,
            propertyId: bill.propertyId,
            propertyName: propertyMap.get(bill.propertyId)?.name ?? bill.propertyId,
            billId: bill.id,
            period: bill.period,
            dueDate: bill.dueDate,
            overdueDays,
            balance,
            formattedBalance: formatInr(balance),
          },
        };
      })
      .filter(({ bill, row }) => bill.status === 'overdue' || row.overdueDays > 0)
      .sort((left, right) => {
        const leftRank = left.bill.status === 'overdue' ? 0 : 1;
        const rightRank = right.bill.status === 'overdue' ? 0 : 1;
        return leftRank - rightRank || right.row.overdueDays - left.row.overdueDays || right.row.balance - left.row.balance;
      })
      .slice(0, 6)
      .map(({ row }) => row);

    const recentActivity = context.db.get('auditEvents')
      .filter((event) => {
        const eventPropertyId = auditPropertyId(context, event);
        if (eventPropertyId) return propertyIds.has(eventPropertyId);
        return resolvedPropertyId === 'all';
      })
      .sort((left, right) => right.at.localeCompare(left.at))
      .slice(0, 8)
      .map((event) => ({
        id: event.id,
        at: event.at,
        relativeAt: relativeTime(event.at, now),
        actorName: usersMap.get(event.actorId)?.name ?? event.actorId,
        action: formatActionLabel(event.action),
        summary: event.summary,
        entityKind: event.entityRef.kind,
        entityId: event.entityRef.id,
        tone: activityTone(event.action),
      }));

    const summary: AdminSummaryReport = {
      propertyId: resolvedPropertyId,
      currentPeriod,
      kpis: {
        occupancyPercent,
        occupiedBeds,
        totalBeds,
        vacantBeds,
        collectedThisMonth,
        billedThisMonth,
        collectionRatePercent,
        outstandingDues,
        overdueCount,
        openComplaints,
        inProgressComplaints,
        pendingApprovals: pendingChangeRequests.length,
      },
      occupancyByProperty,
      collections6Months,
      duesAging,
      complaintsByCategory,
      pendingApprovals,
      overdueTenants,
      recentActivity,
    };

    return { body: success(summary), status: 200 };
  });

  function isFeatureEnabledForProperty(context: MockHandlerContext, property: Property, key: FeatureKey): boolean {
    const workspace = context.db.get('workspaces')[0];
    return Boolean(workspace?.featureCatalog[key] && property.features[key]);
  }

  registry.register('GET', '/api/v1/reports/manager-summary', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role === 'tenant') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Manager dashboard access is required.' }), status: 403 };
    }

    const scoped = accessibleProperties(context);
    const requestedPropertyId = context.query.propertyId ?? context.query.filters['propertyId'];
    let targetProperties = scoped;
    let resolvedPropertyId = 'all';

    if (requestedPropertyId && requestedPropertyId !== 'all') {
      const matched = scoped.find((property) => property.id === requestedPropertyId);
      if (!matched) {
        return { body: failure({ code: 'NOT_FOUND', message: 'Property not found in current scope.' }), status: 404 };
      }
      targetProperties = [matched];
      resolvedPropertyId = matched.id;
    }

    const propertyIds = new Set(targetProperties.map((property) => property.id));
    const propertyMap = new Map(targetProperties.map((property) => [property.id, property]));
    const usersMap = new Map(context.db.get('users').map((item) => [item.id, item]));
    const tenants = context.db.get('tenants').filter((tenant) => propertyIds.has(tenant.propertyId));
    const tenantsMap = new Map(context.db.get('tenants').map((item) => [item.id, item]));

    const beds = context.db.get('beds').filter((bed) => propertyIds.has(bed.propertyId));
    const occupiedBeds = beds.filter((bed) => bed.status === 'occupied').length;
    const vacantBeds = beds.filter((bed) => bed.status === 'available').length;
    const totalBeds = beds.length;
    const occupancyPercent = totalBeds === 0 ? 0 : Math.round((occupiedBeds / totalBeds) * 100);

    const occupancyByProperty = targetProperties.map((property) => {
      const propBeds = beds.filter((bed) => bed.propertyId === property.id);
      const propOccupied = propBeds.filter((bed) => bed.status === 'occupied').length;
      return {
        propertyId: property.id,
        propertyName: property.name,
        propertyCode: property.code,
        occupiedBeds: propOccupied,
        totalBeds: propBeds.length,
        occupancyPercent: propBeds.length === 0 ? 0 : Math.round((propOccupied / propBeds.length) * 100),
      };
    });

    const allComplaints = context.db.get('complaints').filter((complaint) => propertyIds.has(complaint.propertyId));
    const openComplaintsCount = allComplaints.filter((complaint) => complaint.status === 'open').length;
    const inProgressCount = allComplaints.filter((complaint) => complaint.status === 'in_progress').length;
    const activeComplaints = allComplaints
      .filter((complaint) => complaint.status === 'open' || complaint.status === 'in_progress')
      .slice(0, 5)
      .map((complaint) => ({
        id: complaint.id,
        title: complaint.title,
        tenantName: tenantsMap.get(complaint.tenantId)?.fullName ?? complaint.tenantId,
        propertyName: propertyMap.get(complaint.propertyId)?.name ?? complaint.propertyId,
        priority: complaint.priority,
        status: complaint.status,
      }));

    const pendingKycList = tenants.filter((tenant) => tenant.kycStatus === 'pending');
    const pendingKyc = pendingKycList.slice(0, 5).map((tenant) => ({
      tenantId: tenant.id,
      fullName: tenant.fullName,
      propertyName: propertyMap.get(tenant.propertyId)?.name ?? tenant.propertyId,
      phone: tenant.phone,
      kycStatus: tenant.kycStatus,
    }));

    const myRequests = context.db.get('changeRequests')
      .filter((request) => propertyIds.has(request.propertyId) && request.requestedBy === user.id && request.status === 'pending')
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
    const myPendingRequests = myRequests.slice(0, 5).map((request) => {
      const labelValue = typeof request.payload['label'] === 'string'
        ? request.payload['label']
        : typeof request.payload['name'] === 'string'
          ? request.payload['name']
          : request.id;
      return {
        id: request.id,
        propertyId: request.propertyId,
        propertyName: propertyMap.get(request.propertyId)?.name ?? request.propertyId,
        type: request.type,
        typeLabel: REQUEST_TYPE_LABELS[request.type],
        summary: String(labelValue),
        requestedByName: usersMap.get(request.requestedBy)?.name ?? request.requestedBy,
        createdAt: request.createdAt,
      };
    });

    const unpaidBills = context.db.get('bills')
      .filter((bill) => propertyIds.has(bill.propertyId) && bill.status !== 'void' && bill.status !== 'draft' && bill.total - bill.paid > 0)
      .sort((left, right) => left.dueDate.localeCompare(right.dueDate));
    const upcomingDuesAmount = unpaidBills.reduce((sum, bill) => sum + (bill.total - bill.paid), 0);
    const upcomingDues = unpaidBills.slice(0, 6).map((bill) => {
      const balance = Math.max(0, bill.total - bill.paid);
      return {
        billId: bill.id,
        tenantId: bill.tenantId,
        tenantName: tenantsMap.get(bill.tenantId)?.fullName ?? bill.tenantId,
        propertyName: propertyMap.get(bill.propertyId)?.name ?? bill.propertyId,
        period: bill.period,
        dueDate: bill.dueDate,
        balance,
        formattedBalance: formatInr(balance),
        status: bill.status,
      };
    });

    const visitorsEnabled = targetProperties.some((property) => isFeatureEnabledForProperty(context, property, 'visitors'));
    const todayDate = new Date().toISOString().slice(0, 10);
    const todayVisitorList = visitorsEnabled
      ? context.db.get('visitors')
          .filter((visitor) => propertyIds.has(visitor.propertyId)
            && isFeatureEnabledForProperty(context, propertyMap.get(visitor.propertyId)!, 'visitors')
            && (visitor.expectedAt?.slice(0, 10) === todayDate || visitor.status === 'checked_in'))
      : [];
    const todayVisitors = todayVisitorList.slice(0, 6).map((visitor) => ({
      id: visitor.id,
      name: visitor.name,
      tenantName: tenantsMap.get(visitor.tenantId)?.fullName ?? visitor.tenantId,
      propertyName: propertyMap.get(visitor.propertyId)?.name ?? visitor.propertyId,
      purpose: visitor.purpose,
      status: visitor.status,
      expectedLabel: visitor.expectedAt ? relativeTime(visitor.expectedAt) : 'Today',
    }));

    const summary: ManagerDashboardSummary = {
      propertyId: resolvedPropertyId,
      visitorsEnabled,
      kpis: {
        occupancyPercent,
        occupiedBeds,
        totalBeds,
        vacantBeds,
        openComplaints: openComplaintsCount,
        inProgressComplaints: inProgressCount,
        pendingKycCount: pendingKycList.length,
        myPendingRequestsCount: myRequests.length,
        upcomingDuesAmount,
        upcomingDuesCount: unpaidBills.length,
        todayVisitorsCount: todayVisitorList.length,
      },
      occupancyByProperty,
      openComplaints: activeComplaints,
      pendingKyc,
      myPendingRequests,
      upcomingDues,
      todayVisitors,
    };

    return { body: success(summary), status: 200 };
  });

  registry.register('GET', '/api/v1/reports/tenant-home', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'tenant' || !user.tenantId) {
      return { body: failure({ code: 'FORBIDDEN', message: 'Tenant access is required.' }), status: 403 };
    }

    const tenant = context.db.get('tenants').find((item) => item.id === user.tenantId);
    if (!tenant) {
      return { body: failure({ code: 'NOT_FOUND', message: 'Tenant profile not found.' }), status: 404 };
    }

    const property = context.db.get('properties').find((item) => item.id === tenant.propertyId);
    const allocation = context.db.get('allocations').find((item) => item.tenantId === tenant.id && item.status === 'active');
    const bed = allocation ? context.db.get('beds').find((item) => item.id === allocation.bedId) : undefined;
    const room = bed ? context.db.get('rooms').find((item) => item.id === bed.roomId) : undefined;
    const floor = room ? context.db.get('floors').find((item) => item.id === room.floorId) : undefined;

    const stay = allocation && property && bed && room
      ? {
          propertyId: property.id,
          propertyName: property.name,
          propertyAddress: `${property.address.line1}, ${property.address.city}`,
          floorLabel: floor?.label ?? 'Floor',
          roomName: room.name,
          bedLabel: bed.label,
          packageName: allocation.packageSnapshot.name,
          monthlyRent: allocation.packageSnapshot.monthlyRent,
          formattedRent: formatInr(allocation.packageSnapshot.monthlyRent),
          startDate: allocation.startDate,
        }
      : null;

    const rankBill = (status: BillStatus): number => {
      const rank: Record<BillStatus, number> = { overdue: 0, due: 1, partially_paid: 2, draft: 3, paid: 4, void: 5 };
      return rank[status];
    };
    const tenantBills = context.db.get('bills')
      .filter((bill) => bill.tenantId === tenant.id && bill.status !== 'void')
      .sort((left, right) => right.period.localeCompare(left.period) || rankBill(left.status) - rankBill(right.status));
    const featuredBill = tenantBills.find((bill) => bill.status !== 'paid') ?? tenantBills[0];
    const currentBill = featuredBill
      ? {
          billId: featuredBill.id,
          period: featuredBill.period,
          dueDate: featuredBill.dueDate,
          total: featuredBill.total,
          paid: featuredBill.paid,
          balance: Math.max(0, featuredBill.total - featuredBill.paid),
          formattedBalance: formatInr(Math.max(0, featuredBill.total - featuredBill.paid)),
          status: featuredBill.status,
        }
      : null;

    const activeComplaints = context.db.get('complaints')
      .filter((complaint) => complaint.tenantId === tenant.id && (complaint.status === 'open' || complaint.status === 'in_progress'));
    const openComplaints = activeComplaints.slice(0, 4).map((complaint) => ({
      id: complaint.id,
      title: complaint.title,
      category: complaint.category,
      priority: complaint.priority,
      status: complaint.status,
    }));

    const messEnabled = property ? isFeatureEnabledForProperty(context, property, 'mess') : false;
    const announcementsEnabled = property ? isFeatureEnabledForProperty(context, property, 'announcements') : false;
    const visitorsEnabled = property ? isFeatureEnabledForProperty(context, property, 'visitors') : false;

    const now = new Date();
    const announcements = announcementsEnabled && property
      ? context.db.get('announcements')
          .filter((item) => item.propertyIds.includes(property.id) && (!item.expiresAt || item.expiresAt >= now.toISOString()))
          .sort((left, right) => Number(right.pinned) - Number(left.pinned) || right.publishedAt.localeCompare(left.publishedAt))
          .slice(0, 3)
          .map((item) => ({
            id: item.id,
            title: item.title,
            body: item.body,
            pinned: item.pinned,
            publishedAt: item.publishedAt,
          }))
      : [];

    const todayWeekday = now.getDay();
    const menu = messEnabled && property
      ? context.db.get('menus').find((item) => item.propertyId === property.id && item.weekday === todayWeekday)
      : undefined;
    const todayMenu = menu
      ? {
          weekdayLabel: WEEKDAY_LABELS[todayWeekday],
          timings: property?.messTimings ?? DEFAULT_MESS_TIMINGS,
          meals: menu.meals,
        }
      : null;

    const summary: TenantHomeSummary = {
      tenantId: tenant.id,
      tenantName: tenant.fullName,
      kycStatus: tenant.kycStatus,
      features: {
        mess: messEnabled,
        announcements: announcementsEnabled,
        visitors: visitorsEnabled,
      },
      stay,
      currentBill,
      openComplaintsCount: activeComplaints.length,
      openComplaints,
      announcements,
      todayMenu,
    };

    return { body: success(summary), status: 200 };
  });

  function resolveReportsScope(context: MockHandlerContext): {
    enabled?: Property[];
    enabledNames: string[];
    excludedCount: number;
    error?: { status: number; body: ReturnType<typeof failure> };
  } {
    const all = context.db.get('properties');
    const enabled = all.filter((property) => isFeatureEnabledForProperty(context, property, 'reports'));
    const requestedPropertyId = context.query.propertyId ?? context.query.filters['propertyId'];

    if (requestedPropertyId && requestedPropertyId !== 'all') {
      const target = all.find((property) => property.id === requestedPropertyId);
      if (!target || !isFeatureEnabledForProperty(context, target, 'reports')) {
        return {
          enabledNames: enabled.map((property) => property.name),
          excludedCount: Math.max(0, all.length - enabled.length),
          error: { status: 404, body: failure({ code: 'FEATURE_DISABLED', message: 'Reports is disabled for this property.' }) },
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
        error: { status: 404, body: failure({ code: 'FEATURE_DISABLED', message: 'Reports is disabled for the current scope.' }) },
      };
    }

    return {
      enabled,
      enabledNames: enabled.map((property) => property.name),
      excludedCount: Math.max(0, all.length - enabled.length),
    };
  }

  function buildReportsHubData(context: MockHandlerContext, targetProperties: Property[]) {
    const propertyIds = new Set(targetProperties.map((property) => property.id));
    const beds = context.db.get('beds').filter((bed) => propertyIds.has(bed.propertyId));
    const bills = context.db.get('bills').filter((bill) => propertyIds.has(bill.propertyId) && bill.status !== 'void');
    const complaints = context.db.get('complaints').filter((complaint) => propertyIds.has(complaint.propertyId));
    const now = new Date();
    const periodFilter = context.query.filters['period'];
    const categoryFilter = context.query.filters['category'];

    const occupancy = targetProperties.map((property) => {
      const propBeds = beds.filter((bed) => bed.propertyId === property.id);
      const occupiedBeds = propBeds.filter((bed) => bed.status === 'occupied').length;
      const vacantBeds = propBeds.filter((bed) => bed.status === 'available').length;
      const maintenanceBeds = propBeds.filter((bed) => bed.status === 'maintenance').length;
      return {
        propertyId: property.id,
        propertyName: property.name,
        totalBeds: propBeds.length,
        occupiedBeds,
        vacantBeds,
        maintenanceBeds,
        occupancyPercent: propBeds.length === 0 ? 0 : Math.round((occupiedBeds / propBeds.length) * 100),
      };
    });

    const periods = recentPeriods(now, 6).filter((item) => !periodFilter || item.period === periodFilter);
    const collections = periods.map(({ period, label }) => {
      const periodBills = bills.filter((bill) => bill.period === period);
      const billed = periodBills.reduce((sum, bill) => sum + bill.total, 0);
      const collected = periodBills.reduce((sum, bill) => sum + bill.paid, 0);
      const outstanding = Math.max(0, billed - collected);
      return {
        period,
        label,
        billed,
        collected,
        outstanding,
        formattedBilled: formatInr(billed),
        formattedCollected: formatInr(collected),
        formattedOutstanding: formatInr(outstanding),
        collectionRatePercent: billed === 0 ? 0 : Math.round((collected / billed) * 100),
      };
    });

    const unpaidBills = bills.filter((bill) => bill.status !== 'draft' && bill.total - bill.paid > 0);
    const totalOutstanding = unpaidBills.reduce((sum, bill) => sum + (bill.total - bill.paid), 0);
    const bucketDefs = [
      { bucket: '0_30', label: '0–30 days', min: 0, max: 30 },
      { bucket: '31_60', label: '31–60 days', min: 31, max: 60 },
      { bucket: '61_90', label: '61–90 days', min: 61, max: 90 },
      { bucket: '90_plus', label: '90+ days', min: 91, max: Number.POSITIVE_INFINITY },
    ];
    const agingStats = bucketDefs.map((def) => ({ ...def, count: 0, amount: 0 }));
    const msPerDay = 86_400_000;
    for (const bill of unpaidBills) {
      const balance = Math.max(0, bill.total - bill.paid);
      const overdueDays = Math.max(0, Math.floor((now.getTime() - new Date(bill.dueDate).getTime()) / msPerDay));
      const target = agingStats.find((item) => overdueDays >= item.min && overdueDays <= item.max) ?? agingStats[0];
      target.count += 1;
      target.amount += balance;
    }
    const duesAging = agingStats.map(({ bucket, label, count, amount }) => ({
      bucket,
      label,
      count,
      amount,
      formattedAmount: formatInr(amount),
      sharePercent: totalOutstanding === 0 ? 0 : Math.round((amount / totalOutstanding) * 100),
    }));

    const categories = categoryFilter
      ? COMPLAINT_CATEGORY_VALUES.filter((item) => item === categoryFilter)
      : [...COMPLAINT_CATEGORY_VALUES];
    const complaintResolution = categories
      .map((category) => {
        const list = complaints.filter((item) => item.category === category);
        const resolved = list.filter((item) => item.status === 'resolved' || item.status === 'closed');
        const openCount = list.length - resolved.length;
        const hours = resolved.map((item) => {
          const first = item.timeline[0]?.at;
          const last = item.timeline[item.timeline.length - 1]?.at;
          if (!first || !last || first === last) return 18;
          return Math.max(1, Math.round((new Date(last).getTime() - new Date(first).getTime()) / 3_600_000));
        });
        const avgResolutionHours = hours.length === 0
          ? 0
          : Math.round(hours.reduce((sum, value) => sum + value, 0) / hours.length);
        return {
          category,
          label: CATEGORY_LABELS[category],
          totalCount: list.length,
          resolvedCount: resolved.length,
          openCount,
          avgResolutionHours,
        };
      })
      .filter((item) => item.totalCount > 0);

    return { occupancy, collections, duesAging, complaintResolution };
  }

  registry.register('GET', '/api/v1/reports/hub', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'admin') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required for reports.' }), status: 403 };
    }

    const scope = resolveReportsScope(context);
    if (scope.error || !scope.enabled) return scope.error!;

    const data = buildReportsHubData(context, scope.enabled);
    return {
      body: success({
        ...data,
        enabledPropertyNames: scope.enabledNames,
        excludedCount: scope.excludedCount,
      }),
      status: 200,
    };
  });

  registry.register('GET', '/api/v1/reports/export', (context) => {
    const user = context.currentUser;
    if (!user) {
      return { body: failure({ code: 'UNAUTHENTICATED', message: 'A valid demo session is required.' }), status: 401 };
    }
    if (user.role !== 'admin') {
      return { body: failure({ code: 'FORBIDDEN', message: 'Admin access is required for report export.' }), status: 403 };
    }

    const scope = resolveReportsScope(context);
    if (scope.error || !scope.enabled) return scope.error!;

    const data = buildReportsHubData(context, scope.enabled);
    const report = context.query.filters['report'] || 'occupancy';
    const csvCell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    let lines: string[];

    if (report === 'collections') {
      lines = [
        ['Period', 'Month', 'Billed (INR)', 'Collected (INR)', 'Outstanding (INR)', 'Rate (%)'].map(csvCell).join(','),
        ...data.collections.map((row) =>
          [row.period, row.label, (row.billed / 100).toFixed(2), (row.collected / 100).toFixed(2), (row.outstanding / 100).toFixed(2), row.collectionRatePercent]
            .map(csvCell)
            .join(','),
        ),
      ];
    } else if (report === 'dues_aging') {
      lines = [
        ['Bucket', 'Invoices', 'Amount (INR)', 'Share (%)'].map(csvCell).join(','),
        ...data.duesAging.map((row) =>
          [row.label, row.count, (row.amount / 100).toFixed(2), row.sharePercent].map(csvCell).join(','),
        ),
      ];
    } else if (report === 'complaints') {
      lines = [
        ['Category', 'Total', 'Resolved', 'Open', 'Avg Resolution (hrs)'].map(csvCell).join(','),
        ...data.complaintResolution.map((row) =>
          [row.label, row.totalCount, row.resolvedCount, row.openCount, row.avgResolutionHours].map(csvCell).join(','),
        ),
      ];
    } else {
      lines = [
        ['Property', 'Total Beds', 'Occupied', 'Vacant', 'Maintenance', 'Occupancy (%)'].map(csvCell).join(','),
        ...data.occupancy.map((row) =>
          [row.propertyName, row.totalBeds, row.occupiedBeds, row.vacantBeds, row.maintenanceBeds, row.occupancyPercent]
            .map(csvCell)
            .join(','),
        ),
      ];
    }

    return {
      body: success({ csv: lines.join('\n'), fileName: `report-${report}.csv` }),
      status: 200,
    };
  });
}
