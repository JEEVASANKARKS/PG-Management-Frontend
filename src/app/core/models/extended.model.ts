import { ID, ISODate, Money } from './common.model';

export interface MessTimings {
  breakfast: string;
  lunch: string;
  snacks: string;
  dinner: string;
}

export const DEFAULT_MESS_TIMINGS: MessTimings = {
  breakfast: '07:30 – 09:30',
  lunch: '12:30 – 14:30',
  snacks: '17:00 – 18:00',
  dinner: '20:00 – 22:00',
};

export interface MenuDay {
  id: ID;
  propertyId: ID;
  weekday: number;
  meals: {
    breakfast: string;
    lunch: string;
    snacks: string;
    dinner: string;
  };
}

export interface PropertyMessSchedule {
  propertyId: ID;
  propertyName: string;
  propertyCode: string;
  timings: MessTimings;
  days: MenuDay[];
}

export interface MessMenuResponse {
  properties: PropertyMessSchedule[];
  enabledPropertyNames: string[];
  excludedCount: number;
}

export const VISITOR_STATUS_VALUES = ['expected', 'checked_in', 'checked_out', 'denied'] as const;
export type VisitorStatus = (typeof VISITOR_STATUS_VALUES)[number];
export const VISITOR_STATUS_LABELS: Record<VisitorStatus, string> = {
  expected: 'Expected',
  checked_in: 'Checked in',
  checked_out: 'Checked out',
  denied: 'Denied',
};
export interface Visitor {
  id: ID;
  propertyId: ID;
  tenantId: ID;
  name: string;
  phone: string;
  purpose: string;
  expectedAt?: ISODate;
  inAt?: ISODate;
  outAt?: ISODate;
  status: VisitorStatus;
}

export const GATE_PASS_TYPE_VALUES = ['late_entry', 'overnight_out', 'guest_stay'] as const;
export type GatePassType = (typeof GATE_PASS_TYPE_VALUES)[number];
export const GATE_PASS_STATUS_VALUES = ['pending', 'approved', 'rejected', 'cancelled'] as const;
export type GatePassStatus = (typeof GATE_PASS_STATUS_VALUES)[number];
export const GATE_PASS_STATUS_LABELS: Record<GatePassStatus, string> = {
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};
export interface GatePass {
  id: ID;
  propertyId: ID;
  tenantId: ID;
  type: GatePassType;
  from: ISODate;
  to: ISODate;
  reason: string;
  status: GatePassStatus;
  decidedBy?: ID;
}

export interface Announcement {
  id: ID;
  propertyIds: ID[];
  title: string;
  body: string;
  pinned: boolean;
  publishedAt: ISODate;
  expiresAt?: ISODate;
  authorId: ID;
}

export interface Expense {
  id: ID;
  propertyId: ID;
  category: string;
  amount: Money;
  date: ISODate;
  vendor?: string;
  note?: string;
}
