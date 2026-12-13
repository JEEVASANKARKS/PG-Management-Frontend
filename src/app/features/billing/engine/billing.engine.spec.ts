import { calculateGst, buildBill, compareBills, deriveBillStatus, evenlySplitInteger, splitElectricity } from './billing.engine';

describe('billing engine', () => {
  it('splits remainder cents in allocation order', () => {
    expect(evenlySplitInteger(101, 3)).toEqual([34, 34, 33]);
  });

  it('returns no shares for zero occupants', () => {
    expect(splitElectricity(500, [])).toEqual([]);
  });

  it('sorts eligible occupants and excludes electricity package occupants', () => {
    const shares = splitElectricity(100, [
      { id: 'b', startDate: '2026-02-01', includesElectricity: true },
      { id: 'c', startDate: '2026-01-15', includesElectricity: false, status: 'active' },
      { id: 'a', startDate: '2026-01-01', includesElectricity: false, status: 'active' },
    ]);
    expect(shares).toEqual([50, 50]);
  });

  it('calculates additional and included GST with half-up rounding', () => {
    expect(calculateGst({ rent: 550000, ratePercent: 5, gstApplicable: true, mode: 'additional' })).toEqual({
      tax: 27500,
      lineAmount: 27500,
      totalDelta: 27500,
      includedTax: 27500,
    });
    expect(calculateGst({ rent: 550000, ratePercent: 5, gstApplicable: true, mode: 'included' })).toEqual({
      tax: 26190,
      lineAmount: 0,
      totalDelta: 0,
      includedTax: 26190,
    });
  });

  it('does not add GST for exempt packages', () => {
    expect(calculateGst({ rent: 550000, ratePercent: 5, gstApplicable: false, mode: 'additional' })).toEqual({
      tax: 0,
      lineAmount: 0,
      totalDelta: 0,
      includedTax: 0,
    });
  });

  it('derives overdue status only after the due date', () => {
    expect(deriveBillStatus(0, 100, '2026-12-07', new Date('2026-12-06T12:00:00Z'))).toBe('due');
    expect(deriveBillStatus(0, 100, '2026-12-05', new Date('2026-12-06T12:00:00Z'))).toBe('overdue');
  });

  it('derives partial and fully paid statuses', () => {
    expect(deriveBillStatus(40, 100, '2026-12-20', new Date('2026-12-01T00:00:00Z'))).toBe('partially_paid');
    expect(deriveBillStatus(100, 100, '2026-12-20', new Date('2026-12-01T00:00:00Z'))).toBe('paid');
  });

  it('builds an additional-GST bill and due date', () => {
    const bill = buildBill({
      tenantId: 'tenant',
      propertyId: 'property',
      allocationId: 'allocation',
      period: '2026-12',
      dueDay: 7,
      rent: 550000,
      electricity: 8500,
      gst: { rent: 550000, ratePercent: 5, gstApplicable: true, mode: 'additional' },
      now: new Date('2026-12-01T00:00:00Z'),
    });
    expect(bill.dueDate).toBe('2026-12-07');
    expect(bill.total).toBe(586000);
    expect(bill.lines.map((line) => line.type)).toEqual(['rent', 'electricity', 'gst']);
  });

  it('orders unpaid bills before paid and void bills', () => {
    const bills = [
      { status: 'paid' as const, dueDate: '2026-01-01' },
      { status: 'overdue' as const, dueDate: '2026-02-01' },
      { status: 'due' as const, dueDate: '2026-03-01' },
      { status: 'void' as const, dueDate: '2025-12-01' },
      { status: 'partially_paid' as const, dueDate: '2026-01-15' },
      { status: 'draft' as const, dueDate: '2026-04-01' },
    ];
    expect(bills.sort(compareBills).map((bill) => bill.status)).toEqual([
      'overdue', 'due', 'partially_paid', 'draft', 'paid', 'void',
    ]);
  });

  it('uses due-date order to break equal-status ties', () => {
    expect(compareBills(
      { status: 'due', dueDate: '2026-12-05' },
      { status: 'due', dueDate: '2026-12-10' },
    )).toBe(-1);
  });

  it('supports draft and void status overrides', () => {
    expect(deriveBillStatus(100, 100, '2026-12-05', new Date('2026-12-06T00:00:00Z'), 'draft')).toBe('draft');
    expect(deriveBillStatus(0, 100, '2026-12-05', new Date('2026-12-06T00:00:00Z'), 'void')).toBe('void');
  });

  it('excludes ended and transferred allocations from electricity shares', () => {
    expect(splitElectricity(60, [
      { id: 'a', startDate: '2026-01-01', includesElectricity: false, status: 'ended' },
      { id: 'b', startDate: '2026-01-02', includesElectricity: false, status: 'transferred' },
    ])).toEqual([]);
  });

  it('returns zero GST for zero rate and rejects invalid values', () => {
    expect(calculateGst({ rent: 100, ratePercent: 0, gstApplicable: true, mode: 'additional' }).tax).toBe(0);
    expect(() => calculateGst({ rent: -1, ratePercent: 5, gstApplicable: true, mode: 'additional' })).toThrow();
    expect(() => splitElectricity(-1, [])).toThrow();
  });

  it('builds included-GST and adjustment lines', () => {
    const bill = buildBill({
      tenantId: 'tenant',
      propertyId: 'property',
      allocationId: 'allocation',
      period: '2026-12',
      dueDay: 28,
      rent: 10000,
      electricity: 0,
      adjustments: -500,
      gst: { rent: 10000, ratePercent: 5, gstApplicable: true, mode: 'included' },
      now: new Date('2026-12-01T00:00:00Z'),
    });
    expect(bill.dueDate).toBe('2026-12-28');
    expect(bill.lines.map((line) => line.type)).toContain('adjustment');
  });
});
