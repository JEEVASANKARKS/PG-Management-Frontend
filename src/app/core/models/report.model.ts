import { BillStatus } from './billing.model';
import { ChangeRequestType } from './change-request.model';
import { ID, ISODate, Money, Period } from './common.model';
import { ComplaintCategory, ComplaintPriority, ComplaintStatus } from './complaint.model';
import { MessTimings, VisitorStatus } from './extended.model';
import { KycStatus } from './tenant.model';

export interface AdminSummaryKpis {
  occupancyPercent: number;
  occupiedBeds: number;
  totalBeds: number;
  vacantBeds: number;
  collectedThisMonth: Money;
  billedThisMonth: Money;
  collectionRatePercent: number;
  outstandingDues: Money;
  overdueCount: number;
  openComplaints: number;
  inProgressComplaints: number;
  pendingApprovals: number;
}

export interface PropertyOccupancyPoint {
  propertyId: ID;
  propertyName: string;
  propertyCode: string;
  occupiedBeds: number;
  totalBeds: number;
  occupancyPercent: number;
}

export interface MonthlyCollectionPoint {
  period: Period;
  label: string;
  billed: Money;
  collected: Money;
}

export interface DuesAgingBucket {
  bucket: '0_30' | '31_60' | '61_90' | '90_plus';
  label: string;
  amount: Money;
  count: number;
  sharePercent: number;
}

export interface ComplaintCategoryPoint {
  category: ComplaintCategory;
  label: string;
  count: number;
}

export interface PendingApprovalRow {
  id: ID;
  propertyId: ID;
  propertyName: string;
  type: ChangeRequestType;
  typeLabel: string;
  summary: string;
  requestedByName: string;
  createdAt: ISODate;
}

export interface OverdueTenantRow {
  tenantId: ID;
  tenantName: string;
  propertyId: ID;
  propertyName: string;
  billId: ID;
  period: Period;
  dueDate: ISODate;
  overdueDays: number;
  balance: Money;
  formattedBalance: string;
}

export interface RecentActivityItem {
  id: ID;
  at: ISODate;
  relativeAt: string;
  actorName: string;
  action: string;
  summary: string;
  entityKind: string;
  entityId: ID;
  tone: 'neutral' | 'brand' | 'success' | 'warning' | 'danger';
}

export interface AdminSummaryReport {
  propertyId: ID | 'all';
  currentPeriod: Period;
  kpis: AdminSummaryKpis;
  occupancyByProperty: PropertyOccupancyPoint[];
  collections6Months: MonthlyCollectionPoint[];
  duesAging: DuesAgingBucket[];
  complaintsByCategory: ComplaintCategoryPoint[];
  pendingApprovals: PendingApprovalRow[];
  overdueTenants: OverdueTenantRow[];
  recentActivity: RecentActivityItem[];
}

export interface ManagerDashboardKpis {
  occupancyPercent: number;
  occupiedBeds: number;
  totalBeds: number;
  vacantBeds: number;
  openComplaints: number;
  inProgressComplaints: number;
  pendingKycCount: number;
  myPendingRequestsCount: number;
  upcomingDuesAmount: Money;
  upcomingDuesCount: number;
  todayVisitorsCount: number;
}

export interface ManagerComplaintRow {
  id: ID;
  title: string;
  tenantName: string;
  propertyName: string;
  priority: ComplaintPriority;
  status: ComplaintStatus;
}

export interface ManagerPendingKycRow {
  tenantId: ID;
  fullName: string;
  propertyName: string;
  phone: string;
  kycStatus: KycStatus;
}

export interface ManagerUpcomingDueRow {
  billId: ID;
  tenantId: ID;
  tenantName: string;
  propertyName: string;
  period: Period;
  dueDate: ISODate;
  balance: Money;
  formattedBalance: string;
  status: BillStatus;
}

export interface ManagerVisitorRow {
  id: ID;
  name: string;
  tenantName: string;
  propertyName: string;
  purpose: string;
  status: VisitorStatus;
  expectedLabel: string;
}

export interface ManagerDashboardSummary {
  propertyId: ID | 'all';
  visitorsEnabled: boolean;
  kpis: ManagerDashboardKpis;
  occupancyByProperty: PropertyOccupancyPoint[];
  openComplaints: ManagerComplaintRow[];
  pendingKyc: ManagerPendingKycRow[];
  myPendingRequests: PendingApprovalRow[];
  upcomingDues: ManagerUpcomingDueRow[];
  todayVisitors: ManagerVisitorRow[];
}

export interface TenantStayCard {
  propertyId: ID;
  propertyName: string;
  propertyAddress: string;
  floorLabel: string;
  roomName: string;
  bedLabel: string;
  packageName: string;
  monthlyRent: Money;
  formattedRent: string;
  startDate: ISODate;
}

export interface TenantCurrentBillCard {
  billId: ID;
  period: Period;
  dueDate: ISODate;
  total: Money;
  paid: Money;
  balance: Money;
  formattedBalance: string;
  status: BillStatus;
}

export interface TenantComplaintCardRow {
  id: ID;
  title: string;
  category: ComplaintCategory;
  priority: ComplaintPriority;
  status: ComplaintStatus;
}

export interface TenantAnnouncementCardRow {
  id: ID;
  title: string;
  body: string;
  pinned: boolean;
  publishedAt: ISODate;
}

export interface TenantTodayMenuCard {
  weekdayLabel: string;
  timings?: MessTimings;
  meals: {
    breakfast: string;
    lunch: string;
    snacks: string;
    dinner: string;
  };
}

export interface TenantHomeSummary {
  tenantId: ID;
  tenantName: string;
  kycStatus: KycStatus;
  features: {
    mess: boolean;
    announcements: boolean;
    visitors: boolean;
  };
  stay: TenantStayCard | null;
  currentBill: TenantCurrentBillCard | null;
  openComplaintsCount: number;
  openComplaints: TenantComplaintCardRow[];
  announcements: TenantAnnouncementCardRow[];
  todayMenu: TenantTodayMenuCard | null;
}
