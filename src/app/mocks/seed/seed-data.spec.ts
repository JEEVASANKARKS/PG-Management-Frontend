import { MockDb, StorageLike } from '@mocks/db';
import { createSeedData, seedIfEmpty } from './seed-data';

class TestStorage implements StorageLike {
  private readonly values = new Map<string, string>();
  getItem(key: string): string | null { return this.values.get(key) ?? null; }
  setItem(key: string, value: string): void { this.values.set(key, value); }
  removeItem(key: string): void { this.values.delete(key); }
}

describe('seed data', () => {
  it('is deterministic for a fixed seed date and has the planned scenario counts', () => {
    const date = new Date('2026-12-12T00:00:00.000Z');
    const first = createSeedData(date);
    const second = createSeedData(date);
    expect(first).toEqual(second);
    expect(first.properties).toHaveLength(3);
    expect(first.floors).toHaveLength(9);
    expect(first.beds).toHaveLength(136);
    expect(first.tenants).toHaveLength(123);
    expect(first.allocations).toHaveLength(105);
    expect(first.bills).toHaveLength(630);
    expect(first.complaints).toHaveLength(45);
    expect(first.changeRequests).toHaveLength(10);
    expect(first.gatePasses).toHaveLength(20);
    expect(first.visitors).toHaveLength(40);
    expect(first.announcements).toHaveLength(6);
    expect(first.expenses).toHaveLength(60);
    expect(first.menus).toHaveLength(14);
    expect(first.notifications).toHaveLength(first.users.length);
  });

  it('keeps relational and financial invariants true', () => {
    const data = createSeedData(new Date('2026-12-12T00:00:00.000Z'));
    const allocationByBed = new Map<string, number>();
    for (const allocation of data.allocations) allocationByBed.set(allocation.bedId, (allocationByBed.get(allocation.bedId) ?? 0) + (allocation.status === 'active' ? 1 : 0));
    expect([...allocationByBed.values()].every((count) => count <= 1)).toEqual(true);
    expect(data.beds.filter((bed) => bed.status === 'occupied').every((bed) => allocationByBed.has(bed.id))).toEqual(true);
    expect(data.bills.every((bill) => bill.total === bill.lines.reduce((sum, line) => sum + line.amount, 0))).toEqual(true);
    expect(data.payments.every((payment) => payment.amount <= data.bills.find((bill) => bill.id === payment.billId)!.total)).toEqual(true);
    expect(data.properties.every((property) => property.managerIds.every((id) => data.users.some((user) => user.id === id && user.role === 'manager')))).toEqual(true);
  });

  it('seeds the DB on first construction and supports reset and reseed', () => {
    const db = new MockDb(new TestStorage());
    seedIfEmpty(db, new Date('2026-12-12T00:00:00.000Z'));
    expect(db.get('workspaces')).toHaveLength(1);
    expect(db.get('tenants')).toHaveLength(123);
    db.resetAndReseed();
    expect(db.get('properties')).toHaveLength(3);
  });
});
