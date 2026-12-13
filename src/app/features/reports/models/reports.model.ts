import { ComplaintCategory, Money, Period } from '@core/models';

export type ReportTab = 'occupancy' | 'collections' | 'dues_aging' | 'complaints';

export interface OccupancyReportRow {
  propertyId: string;
  propertyName: string;
  totalBeds: number;
  occupiedBeds: number;
  vacantBeds: number;
  maintenanceBeds: number;
  occupancyPercent: number;
}

export interface CollectionsReportRow {
  period: Period;
  label: string;
  billed: Money;
  collected: Money;
  outstanding: Money;
  formattedBilled: string;
  formattedCollected: string;
  formattedOutstanding: string;
  collectionRatePercent: number;
}

export interface DuesAgingReportRow {
  bucket: string;
  label: string;
  count: number;
  amount: Money;
  formattedAmount: string;
  sharePercent: number;
}

export interface ComplaintResolutionReportRow {
  category: ComplaintCategory;
  label: string;
  totalCount: number;
  resolvedCount: number;
  openCount: number;
  avgResolutionHours: number;
}

export interface ReportsHubResponse {
  occupancy: OccupancyReportRow[];
  collections: CollectionsReportRow[];
  duesAging: DuesAgingReportRow[];
  complaintResolution: ComplaintResolutionReportRow[];
  enabledPropertyNames: string[];
  excludedCount: number;
}
