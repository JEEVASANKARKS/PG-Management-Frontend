import type {
  Allocation, Announcement, AuditEvent, Bed, Bill, ChangeRequest, Complaint, ElectricityEntry, Expense,
  Floor, GatePass, MenuDay, Notification, Package, Payment, Property, Room, Tenant, User, Visitor, Workspace,
} from '@core/models';
import type { DbCollections } from '../db';

export interface SeedTarget {
  get<K extends keyof DbCollections>(collection: K): DbCollections[K];
  batchApply(mutator: (collections: DbCollections) => void): void;
}

const SEED = 0x4f2a19;
const names = ['Aarav Mehta', 'Ananya Iyer', 'Kabir Shah', 'Diya Nair', 'Rohan Kapoor', 'Ishita Rao', 'Vikram Das', 'Meera Joshi'];
const cities = ['Bengaluru', 'Pune', 'Hyderabad'];

class Random {
  private value = SEED;
  next(): number { this.value = (this.value * 1664525 + 1013904223) >>> 0; return this.value / 0x100000000; }
  pick<T>(items: readonly T[]): T { return items[Math.floor(this.next() * items.length)]; }
}

function iso(day: Date, offset: number): string {
  const result = new Date(day);
  result.setUTCDate(result.getUTCDate() + offset);
  return result.toISOString();
}

function period(day: Date, monthsAgo: number): `${number}-${number}` {
  const result = new Date(Date.UTC(day.getUTCFullYear(), day.getUTCMonth() - monthsAgo, 1));
  return `${result.getUTCFullYear()}-${String(result.getUTCMonth() + 1).padStart(2, '0')}` as `${number}-${number}`;
}

function featureCatalog(on: readonly string[]): Workspace['featureCatalog'] {
  return { mess: on.includes('mess'), visitors: on.includes('visitors'), announcements: on.includes('announcements'), expenses: on.includes('expenses'), reports: on.includes('reports'), audit: on.includes('audit') };
}

export function createSeedData(seedDate = new Date()): DbCollections {
  const random = new Random();
  const workspace: Workspace = { id: 'wsp_demo', name: 'Greenfield Stays', currency: 'INR', featureCatalog: featureCatalog(['mess', 'visitors', 'announcements', 'expenses', 'reports', 'audit']), billing: { dueDay: 7 } };
  const properties: Property[] = [
    { id: 'prop_sunrise', name: 'Sunrise Residency', code: 'SUN', type: 'men', address: { line1: '18 Residency Road', city: cities[0], state: 'Karnataka', pincode: '560025' }, status: 'active', managerIds: ['usr_manager_a'], features: featureCatalog(['mess', 'visitors', 'announcements', 'expenses', 'reports', 'audit']), billing: { gstEnabled: true, gstRatePercent: 5, gstMode: 'additional' } },
    { id: 'prop_lotus', name: 'Lotus Court', code: 'LOT', type: 'women', address: { line1: '42 Koregaon Park', city: cities[1], state: 'Maharashtra', pincode: '411001' }, status: 'active', managerIds: ['usr_manager_a'], features: featureCatalog(['mess', 'announcements', 'reports', 'audit']), billing: { gstEnabled: true, gstRatePercent: 5, gstMode: 'included' } },
    { id: 'prop_urban', name: 'Urban Nest', code: 'URB', type: 'co_ed', address: { line1: '7 Banjara Hills', city: cities[2], state: 'Telangana', pincode: '500034' }, status: 'active', managerIds: ['usr_manager_b'], features: featureCatalog([]), billing: { gstEnabled: false, gstRatePercent: 0, gstMode: 'additional' } },
  ];
  const users: User[] = [
    { id: 'usr_admin', role: 'admin', name: 'Nandita Menon', email: 'admin@demo.pg', phone: '+919800000001' },
    { id: 'usr_manager_a', role: 'manager', name: 'Arjun Malhotra', email: 'manager@demo.pg', phone: '+919800000002', assignedPropertyIds: ['prop_sunrise', 'prop_lotus'] },
    { id: 'usr_manager_b', role: 'manager', name: 'Neha Kulkarni', email: 'manager.b@demo.pg', phone: '+919800000003', assignedPropertyIds: ['prop_urban'] },
  ];
  const packages: Package[] = [];
  const rents = [550000, 700000, 950000, 1200000];
  for (const property of properties) for (let index = 0; index < 4; index++) packages.push({ id: `pkg_${property.code.toLowerCase()}_${index + 1}`, propertyId: property.id, name: `${index + 1} sharing ${index === 0 ? 'essential' : index === 1 ? 'comfort' : index === 2 ? 'plus' : 'premium'}`, monthlyRent: rents[index], deposit: rents[index] * (index < 2 ? 1 : 2), inclusions: index % 2 === 0 ? ['food', 'wifi', 'housekeeping'] : ['wifi', 'housekeeping'], gstApplicable: true, status: 'active' });

  const floors: Floor[] = [], rooms: Room[] = [], beds: Bed[] = [];
  const propertyBedCounts = [64, 48, 24];
  const floorCounts = [4, 3, 2];
  properties.forEach((property, propertyIndex) => {
    for (let floorIndex = 0; floorIndex < floorCounts[propertyIndex]; floorIndex++) floors.push({ id: `flr_${property.code.toLowerCase()}_${floorIndex + 1}`, propertyId: property.id, label: `Floor ${floorIndex + 1}`, level: floorIndex + 1, status: 'active' });
    for (let roomIndex = 0; roomIndex < 12; roomIndex++) {
      const floor = floors.find((candidate) => candidate.propertyId === property.id && candidate.level === (roomIndex % floorCounts[propertyIndex]) + 1)!;
      const room: Room = { id: `room_${property.code.toLowerCase()}_${roomIndex + 1}`, propertyId: property.id, floorId: floor.id, name: `${floor.label} - ${String(roomIndex + 1).padStart(2, '0')}`, type: roomIndex % 3 === 0 ? 'double' : 'triple', capacity: 2, amenities: ['wifi', roomIndex % 2 === 0 ? 'study desk' : 'wardrobe'], defaultPackageId: packages[propertyIndex * 4 + (roomIndex % 4)].id, status: 'active' };
      rooms.push(room);
      const roomBeds = Math.floor(propertyBedCounts[propertyIndex] / 12) + (roomIndex < propertyBedCounts[propertyIndex] % 12 ? 1 : 0);
      for (let bedIndex = 0; bedIndex < roomBeds; bedIndex++) beds.push({ id: `bed_${property.code.toLowerCase()}_${roomIndex + 1}_${bedIndex + 1}`, propertyId: property.id, roomId: room.id, label: `${room.name}-${String.fromCharCode(65 + bedIndex)}`, packageId: room.defaultPackageId, status: 'available' });
    }
  });

  const tenants: Tenant[] = [], allocations: Allocation[] = [];
  const occupiedBeds = beds.slice(0, 105);
  for (let index = 0; index < 123; index++) {
    const bed = occupiedBeds[index];
    const propertyId = bed?.propertyId ?? properties[index % properties.length].id;
    const status = index < 105 ? 'active' : index < 111 ? 'onboarding' : 'checked_out';
    const kycStatus = status === 'active' ? 'verified' : index % 4 === 0 ? 'pending' : index % 5 === 0 ? 'rejected' : 'not_submitted';
    const tenant: Tenant = { id: `ten_${String(index + 1).padStart(3, '0')}`, propertyId, fullName: names[index % names.length], phone: `+9198${String(10000000 + index).slice(-8)}`, email: `tenant${index + 1}@demo.pg`, gender: index % 2 ? 'female' : 'male', dob: `199${index % 8}-0${(index % 8) + 1}-15`, occupation: random.pick(['Student', 'Designer', 'Engineer', 'Consultant']), emergencyContact: { name: names[(index + 2) % names.length], phone: `+9197${String(10000000 + index).slice(-8)}`, relation: 'Parent' }, status, kycStatus, documents: kycStatus === 'not_submitted' ? [] : [{ id: `kyc_${index + 1}`, type: 'id_proof', fileName: `id-${index + 1}.pdf`, status: kycStatus === 'rejected' ? 'rejected' : kycStatus === 'verified' ? 'verified' : 'pending' }] };
    tenants.push(tenant);
    users.push({ id: `usr_tenant_${index + 1}`, role: 'tenant', name: tenant.fullName, email: tenant.email, phone: tenant.phone, tenantId: tenant.id });
    if (bed) {
      const pkg = packages.find((candidate) => candidate.id === bed.packageId)!;
      allocations.push({ id: `alloc_${index + 1}`, tenantId: tenant.id, propertyId, bedId: bed.id, startDate: iso(seedDate, -180 - (index % 90)), status: 'active', packageSnapshot: { packageId: pkg.id, name: pkg.name, monthlyRent: pkg.monthlyRent, deposit: pkg.deposit, inclusions: pkg.inclusions, gstApplicable: pkg.gstApplicable }, deposit: { amount: pkg.deposit, status: 'paid' } });
      bed.status = 'occupied';
    }
  }

  const bills: Bill[] = [], payments: Payment[] = [];
  for (const allocation of allocations) for (let month = 0; month < 6; month++) {
    const rent = allocation.packageSnapshot.monthlyRent;
    const electricity = month % 3 === 0 ? 8500 : 0;
    const lines = [{ type: 'rent' as const, label: 'Monthly rent', amount: rent }, ...(electricity ? [{ type: 'electricity' as const, label: 'Electricity', amount: electricity }] : [])];
    const total = lines.reduce((sum, line) => sum + line.amount, 0);
    const paid = month === 0 ? total : month === 1 ? Math.floor(total / 2) : 0;
    const status = paid === total ? 'paid' : paid > 0 ? 'partially_paid' : month === 2 ? 'overdue' : 'due';
    const bill: Bill = { id: `bill_${allocation.id}_${month + 1}`, tenantId: allocation.tenantId, propertyId: allocation.propertyId, allocationId: allocation.id, period: period(seedDate, month), dueDate: iso(seedDate, -month * 30 + 7), lines, total, paid, status };
    bills.push(bill);
    if (paid) payments.push({ id: `pay_${bill.id}`, billId: bill.id, amount: paid, method: month % 2 ? 'upi' : 'bank_transfer', paidAt: iso(seedDate, -month * 30 + 2), reference: `PGM-${month + 1}-${allocation.id}`, recordedBy: 'usr_admin' });
  }

  const electricityEntries: ElectricityEntry[] = [];
  for (const room of rooms) for (let month = 0; month < 3; month++) electricityEntries.push({ id: `elec_${room.id}_${month + 1}`, propertyId: room.propertyId, roomId: room.id, period: period(seedDate, month), units: 80 + (room.id.length * 3) % 90, total: 450000 + (room.id.length * 173) });
  const complaints: Complaint[] = Array.from({ length: 45 }, (_, index) => { const tenant = tenants[index % tenants.length]; return { id: `cmp_${index + 1}`, propertyId: tenant.propertyId, tenantId: tenant.id, category: ['plumbing', 'electrical', 'wifi', 'food', 'housekeeping'][index % 5] as Complaint['category'], priority: ['low', 'medium', 'high', 'urgent'][index % 4] as Complaint['priority'], status: ['open', 'in_progress', 'resolved', 'closed'][index % 4] as Complaint['status'], title: `Maintenance request ${index + 1}`, description: 'Demo issue logged by the resident.', timeline: [{ at: iso(seedDate, -index), actorId: `usr_tenant_${(index % tenants.length) + 1}`, kind: 'created', text: 'Request created' }] }; });
  const changeRequests: ChangeRequest[] = Array.from({ length: 10 }, (_, index) => ({ id: `chg_${index + 1}`, propertyId: properties[index % 3].id, type: ['add_floor', 'add_room', 'add_bed'][index % 3] as ChangeRequest['type'], payload: { label: `Requested space ${index + 1}`, level: index + 5 }, status: index < 4 ? 'pending' : index < 8 ? 'approved' : 'rejected', requestedBy: index % 2 ? 'usr_manager_b' : 'usr_manager_a', ...(index >= 4 ? { reviewedBy: 'usr_admin', decidedAt: iso(seedDate, -index), reviewNote: index < 8 ? 'Approved for demo' : 'Needs review' } : {}), createdAt: iso(seedDate, -index - 2), createdEntityIds: [] }));
  const gatePasses: GatePass[] = Array.from({ length: 20 }, (_, index) => ({ id: `pass_${index + 1}`, propertyId: tenants[index].propertyId, tenantId: tenants[index].id, type: ['late_entry', 'overnight_out', 'guest_stay'][index % 3] as GatePass['type'], from: iso(seedDate, index - 2), to: iso(seedDate, index + 1), reason: 'Personal travel', status: ['pending', 'approved', 'rejected', 'cancelled'][index % 4] as GatePass['status'], ...(index % 4 === 1 ? { decidedBy: 'usr_manager_a' } : {}) }));
  const visitors: Visitor[] = Array.from({ length: 40 }, (_, index) => ({ id: `vis_${index + 1}`, propertyId: tenants[index].propertyId, tenantId: tenants[index].id, name: names[(index + 3) % names.length], phone: `+9196${String(10000000 + index).slice(-8)}`, purpose: 'Family visit', expectedAt: iso(seedDate, index % 4), status: ['expected', 'checked_in', 'checked_out', 'denied'][index % 4] as Visitor['status'] }));
  const announcements: Announcement[] = Array.from({ length: 6 }, (_, index) => ({ id: `ann_${index + 1}`, propertyIds: [properties[index % 3].id], title: `Community update ${index + 1}`, body: 'Please review this community announcement.', pinned: index === 0, publishedAt: iso(seedDate, -index - 1), authorId: 'usr_admin' }));
  const expenses: Expense[] = Array.from({ length: 60 }, (_, index) => ({ id: `exp_${index + 1}`, propertyId: properties[index % 3].id, category: ['Utilities', 'Repairs', 'Supplies', 'Housekeeping'][index % 4], amount: 250000 + index * 1750, date: iso(seedDate, -index), vendor: `Vendor ${index % 7 + 1}`, note: 'Demo operating expense' }));
  const menus: MenuDay[] = properties.slice(0, 2).flatMap((property) => Array.from({ length: 7 }, (_, weekday) => ({ id: `menu_${property.code.toLowerCase()}_${weekday + 1}`, propertyId: property.id, weekday, meals: { breakfast: 'Poha and fruit', lunch: 'Dal, rice and vegetables', snacks: 'Tea and biscuits', dinner: 'Roti, paneer and salad' } })));
  const notifications: Notification[] = users.map((user, index) => ({ id: `notif_${index + 1}`, recipientUserId: user.id, type: 'welcome', title: 'Welcome to Greenfield Stays', body: 'Your demo workspace is ready.', entityRef: { kind: 'workspace', id: workspace.id }, createdAt: iso(seedDate, -index % 5) }));
  const auditEvents: AuditEvent[] = Array.from({ length: 90 }, (_, index) => ({ id: `audit_${index + 1}`, actorId: index % 3 === 0 ? 'usr_admin' : `usr_manager_${index % 2 ? 'a' : 'b'}`, action: 'seeded_demo_data', entityRef: { kind: 'tenant', id: tenants[index % tenants.length].id }, summary: 'Demo record created', at: iso(seedDate, -index % 30) }));
  return { allocations, announcements, auditEvents, beds, bills, changeRequests, complaints, electricityEntries, expenses, floors, gatePasses, menus, notifications, packages, payments, properties, rooms, tenants, users, visitors, workspaces: [workspace] };
}

export function seedIfEmpty(target: SeedTarget, seedDate = new Date()): boolean {
  const hasScenario = target.get('workspaces').length > 0
    && target.get('properties').some((property) => property.id === 'prop_sunrise')
    && target.get('tenants').some((tenant) => tenant.id === 'ten_001')
    && target.get('users').some((user) => user.id === 'usr_tenant_1');
  if (hasScenario) return false;
  const data = createSeedData(seedDate);
  target.batchApply((collections) => Object.assign(collections, data));
  return true;
}

export function resetAndReseed(target: SeedTarget, seedDate = new Date()): void {
  target.batchApply((collections) => Object.assign(collections, createSeedData(seedDate)));
}
