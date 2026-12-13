import { ChangeRequestType } from './change-request.model';
import { ID, ISODate, Money, Period } from './common.model';
import { ComplaintCategory } from './complaint.model';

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
