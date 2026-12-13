import { BillLine, BillStatus } from '@core/models';

export interface ElectricityAllocation {
  id: string;
  startDate: string;
  includesElectricity: boolean;
  roomId?: string;
  status?: 'active' | 'ended' | 'transferred';
}

export interface GstInput {
  rent: number;
  ratePercent: number;
  gstApplicable: boolean;
  mode: 'included' | 'additional';
}

export interface GstResult {
  tax: number;
  lineAmount: number;
  totalDelta: number;
  includedTax: number;
}

export interface BillBuildInput {
  tenantId: string;
  propertyId: string;
  allocationId: string;
  period: string;
  dueDay: number;
  rent: number;
  electricity: number;
  adjustments?: number;
  paid?: number;
  gst: GstInput;
  now?: Date;
  statusOverride?: 'draft' | 'void';
}

export interface BuiltBill {
  tenantId: string;
  propertyId: string;
  allocationId: string;
  period: string;
  dueDate: string;
  lines: BillLine[];
  total: number;
  paid: number;
  status: BillStatus;
}

function roundRatioHalfUp(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) return 0;
  const sign = numerator < 0 ? -1 : 1;
  const absolute = Math.abs(numerator);
  const quotient = Math.floor(absolute / denominator);
  const remainder = absolute - quotient * denominator;
  const rounded = remainder * 2 >= denominator ? quotient + 1 : quotient;
  return sign * rounded;
}

export function splitElectricity(total: number, allocations: readonly ElectricityAllocation[]): number[] {
  if (!Number.isInteger(total) || total < 0) throw new Error('Electricity total must be a non-negative integer amount.');
  const eligible = allocations
    .filter((allocation) => !allocation.includesElectricity)
    .filter((allocation) => allocation.status !== 'ended' && allocation.status !== 'transferred')
    .sort((left, right) => left.startDate.localeCompare(right.startDate) || left.id.localeCompare(right.id));
  if (eligible.length === 0) return [];
  return evenlySplitInteger(total, eligible.length);
}

export function evenlySplitInteger(total: number, count: number): number[] {
  if (!Number.isInteger(total) || total < 0) throw new Error('Total must be a non-negative integer amount.');
  if (!Number.isInteger(count) || count < 0) throw new Error('Count must be a non-negative integer.');
  if (count === 0) return [];
  const base = Math.floor(total / count);
  const remainder = total - base * count;
  return Array.from({ length: count }, (_, index) => base + (index < remainder ? 1 : 0));
}

export function calculateGst(input: GstInput): GstResult {
  if (!Number.isInteger(input.rent) || input.rent < 0) throw new Error('Rent must be a non-negative integer amount.');
  if (!Number.isFinite(input.ratePercent) || input.ratePercent < 0) throw new Error('GST rate must be non-negative.');
  if (!input.gstApplicable || input.ratePercent === 0) {
    return { tax: 0, lineAmount: 0, totalDelta: 0, includedTax: 0 };
  }
  if (input.mode === 'additional') {
    const tax = roundRatioHalfUp(input.rent * input.ratePercent * 100, 10000);
    return { tax, lineAmount: tax, totalDelta: tax, includedTax: tax };
  }
  const tax = roundRatioHalfUp(input.rent * input.ratePercent * 100, (100 + input.ratePercent) * 100);
  return { tax, lineAmount: 0, totalDelta: 0, includedTax: tax };
}

export function deriveBillStatus(paid: number, total: number, dueDate: string, now: Date = new Date(), statusOverride?: 'draft' | 'void'): BillStatus {
  if (statusOverride === 'void') return 'void';
  if (statusOverride === 'draft') return 'draft';
  if (paid >= total) return 'paid';
  if (paid > 0) return 'partially_paid';
  const due = new Date(`${dueDate}T23:59:59.999Z`).getTime();
  const today = new Date(now);
  const todayStart = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return due < todayStart ? 'overdue' : 'due';
}

export function buildBill(input: BillBuildInput): BuiltBill {
  if (!Number.isInteger(input.rent) || input.rent < 0) throw new Error('Rent must be a non-negative integer amount.');
  if (!Number.isInteger(input.electricity) || input.electricity < 0) throw new Error('Electricity must be a non-negative integer amount.');
  if (!/^\d{4}-\d{2}$/.test(input.period)) throw new Error('Period must use YYYY-MM.');
  if (!Number.isInteger(input.dueDay) || input.dueDay < 1 || input.dueDay > 28) throw new Error('Due day must be from 1 to 28.');

  const adjustment = input.adjustments ?? 0;
  if (!Number.isInteger(adjustment)) throw new Error('Adjustment must be an integer amount.');
  const gst = calculateGst(input.gst);
  const lines: BillLine[] = [
    { type: 'rent', label: 'Monthly rent', amount: input.rent },
  ];
  if (input.electricity !== 0) lines.push({ type: 'electricity', label: 'Electricity', amount: input.electricity });
  if (gst.lineAmount !== 0) lines.push({ type: 'gst', label: 'GST', amount: gst.lineAmount });
  if (adjustment !== 0) lines.push({ type: 'adjustment', label: 'Adjustment', amount: adjustment });

  const paid = input.paid ?? 0;
  const total = input.rent + input.electricity + gst.totalDelta + adjustment;
  const dueDate = `${input.period}-${String(input.dueDay).padStart(2, '0')}`;
  return {
    tenantId: input.tenantId,
    propertyId: input.propertyId,
    allocationId: input.allocationId,
    period: input.period,
    dueDate,
    lines,
    total,
    paid,
    status: deriveBillStatus(paid, total, dueDate, input.now, input.statusOverride),
  };
}

export function compareBills(left: { status: BillStatus; dueDate: string }, right: { status: BillStatus; dueDate: string }): number {
  const rank: Record<BillStatus, number> = {
    overdue: 0,
    due: 1,
    partially_paid: 2,
    draft: 3,
    paid: 4,
    void: 5,
  };
  const rankDifference = rank[left.status] - rank[right.status];
  if (rankDifference !== 0) return rankDifference;
  return left.dueDate.localeCompare(right.dueDate);
}
