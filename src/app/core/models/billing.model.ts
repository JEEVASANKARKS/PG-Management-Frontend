import { ID, ISODate, Money, Period } from './common.model';

export const BILL_LINE_TYPES = ['rent', 'electricity', 'gst', 'adjustment'] as const;
export type BillLineType = (typeof BILL_LINE_TYPES)[number];
export const BILL_STATUS_VALUES = ['draft', 'due', 'partially_paid', 'paid', 'overdue', 'void'] as const;
export type BillStatus = (typeof BILL_STATUS_VALUES)[number];
export const BILL_STATUS_LABELS: Record<BillStatus, string> = {
  draft: 'Draft',
  due: 'Due',
  partially_paid: 'Partially paid',
  paid: 'Paid',
  overdue: 'Overdue',
  void: 'Void',
};

export const PAYMENT_METHOD_VALUES = ['cash', 'upi', 'bank_transfer', 'card'] as const;
export type PaymentMethod = (typeof PAYMENT_METHOD_VALUES)[number];

export interface BillLine {
  type: BillLineType;
  label: string;
  amount: Money;
}

export interface Bill {
  id: ID;
  tenantId: ID;
  propertyId: ID;
  allocationId: ID;
  period: Period;
  dueDate: ISODate;
  lines: BillLine[];
  total: Money;
  paid: Money;
  status: BillStatus;
}

export interface Payment {
  id: ID;
  billId: ID;
  amount: Money;
  method: PaymentMethod;
  paidAt: ISODate;
  reference?: string;
  recordedBy: ID;
}

export interface ElectricityEntry {
  id: ID;
  propertyId: ID;
  roomId: ID;
  period: Period;
  units: number;
  total: Money;
}
