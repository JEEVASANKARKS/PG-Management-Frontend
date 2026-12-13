import { Bill, BillLine, Payment } from '@core/models';

export interface BillingListItem extends Bill {
  tenantName: string;
  propertyName: string;
  roomName?: string;
  paidPercent: number;
}

export interface BillDetailView {
  bill: BillingListItem;
  lines: BillLine[];
  payments: Payment[];
}
