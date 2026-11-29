import { Injectable, computed, signal } from '@angular/core';
import { MOCK_ASSETS, MOCK_BEDS, MOCK_BILLS, MOCK_MENU, MOCK_PROPERTIES, MOCK_ROOMS, MOCK_STAFF, MOCK_TENANTS, MOCK_TICKETS } from './data/mock-pg-data';
import { Bed, FoodPackage, FoodPackageDay, GatePass, InventoryAsset, ManagerResidentProfile, ManagerSpaceProposal, MenuDay, MaintenanceTicket, Property, RentBill, Room, Tenant } from './models/pg.models';

export type PortalRole = 'Admin' | 'Manager' | 'Tenant';
export type PgFeature = 'enableManagers' | 'enableMess' | 'enableGatePass' | 'enableAssets' | 'ebIncluded' | 'enableGst' | 'gstIncluded' | 'enableRatings';

export interface DemoRule {
  id: string;
  title: string;
  description: string;
  createdBy: PortalRole;
  status: 'Approved' | 'Pending Admin Approval';
}

export interface PgBill {
  month: string;
  rent: number;
  electricity: number;
  status: 'Paid' | 'Due';
}

export interface PgGatePass extends GatePass {
  escalated: boolean;
}

export interface PgRoom extends Room {
  packageName: string;
  ebIncluded: boolean;
}

@Injectable({ providedIn: 'root' })
export class PgMockStateService {
  private readonly featureState = signal<Record<PgFeature, boolean>>({
    enableManagers: true,
    enableMess: true,
    enableGatePass: true,
    enableAssets: true,
    ebIncluded: false,
    enableGst: true,
    gstIncluded: false,
    enableRatings: false
  });
  private readonly propertyProfileState = signal({ name: 'Nestoria Living', description: 'Thoughtful stays, managed simply.', images: [] as string[] });
  private readonly propertyState = signal<Property[]>(MOCK_PROPERTIES.map((property, index) => ({
    ...property,
    foodPackageId: property.foodPackageId ?? (index === 0 ? 'food-own-5' : index === 1 ? 'food-external-1' : null)
  })));
  private readonly roomState = signal<PgRoom[]>(MOCK_ROOMS.map((room) => ({ ...room, packageName: 'Package 1 · Rent + EB separate', ebIncluded: false })));
  private readonly bedState = signal<Bed[]>(MOCK_BEDS.map((bed) => ({
    ...bed,
    status: bed.id === 'bed-o101-a' ? 'Notice' : bed.status
  })));
  private readonly bedPackageState = signal<Record<string, boolean>>({});
  private readonly tenantState = signal<Tenant[]>(MOCK_TENANTS.map((tenant) => ({ ...tenant })));
  private readonly billState = signal<RentBill[]>(MOCK_BILLS.map((bill) => ({ ...bill })));
  private readonly menuState = signal<MenuDay[]>(MOCK_MENU.map((day) => ({ ...day })));
  private readonly assetState = signal<InventoryAsset[]>(MOCK_ASSETS.map((asset) => ({ ...asset })));
  private readonly foodPackageState = signal<FoodPackage[]>([
    { id: 'food-own-5', name: 'Homestyle Weekday Plan', source: 'Own', priceMonthly: 4200, daysPerWeek: 5, days: this.defaultFoodDays().slice(0, 5) },
    { id: 'food-own-7', name: 'Daily Essentials Plan', source: 'Own', priceMonthly: 5600, daysPerWeek: 7, days: this.defaultFoodDays() },
    { id: 'food-external-1', name: 'Green Bowl Vegetarian Plan', source: 'External', priceMonthly: 6200, daysPerWeek: 7, days: this.defaultFoodDays(), vendorId: 'vendor-1', vendorName: 'Green Bowl Catering' }
  ]);
  private readonly managerProfileState = signal<ManagerResidentProfile[]>([
    { email: 'aarav@pgmanage.app', name: 'Aarav Mehta', propertyId: 'property-1', kycStatus: 'Pending' },
    { email: 'diya@pgmanage.app', name: 'Diya Shah', propertyId: 'property-2', kycStatus: 'Verified', kycDocument: { type: 'Aadhaar', number: 'XXXX-XXXX-1048', fileName: 'diya-aadhaar.pdf', status: 'Verified' } }
  ]);
  private readonly spaceProposalState = signal<ManagerSpaceProposal[]>([]);
  private readonly ticketState = signal<MaintenanceTicket[]>(MOCK_TICKETS.map((ticket) => ({ ...ticket })));
  private readonly gatePassState = signal<PgGatePass[]>([
    { id: 'pass-1', tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', type: 'Overnight', requestedDate: 'Tomorrow', requestedTime: '19:30', returnDate: 'Tomorrow', returnTime: '08:00', status: 'Pending', escalated: true, reason: 'Family visit' },
    { id: 'pass-2', tenantName: 'Nikhil Jain', propertyName: 'Nestoria Koramangala', type: 'Day pass', requestedDate: 'Today', requestedTime: '10:00', returnDate: 'Today', returnTime: '18:00', status: 'Pending', escalated: false, reason: 'Personal work' },
    { id: 'pass-olive-1', tenantName: 'Ananya Das', propertyName: 'Olive House Indiranagar', type: 'Vacating', requestedDate: '20 Oct 2025', requestedTime: '18:00', status: 'Pending', escalated: false, reason: 'Moving to a new city' }
  ]);
  private readonly ruleState = signal<DemoRule[]>([
    { id: 'rule-1', title: 'Quiet hours', description: 'Please keep noise to a minimum between 10 PM and 7 AM.', createdBy: 'Admin', status: 'Approved' },
    { id: 'rule-2', title: 'Shared kitchen care', description: 'Clean your utensils and workspace after each use.', createdBy: 'Admin', status: 'Approved' }
  ]);
  private readonly mealPreferenceState = signal<Record<string, boolean>>({ breakfast: true, lunch: true, dinner: true });

  readonly features = this.featureState.asReadonly();
  readonly propertyProfile = this.propertyProfileState.asReadonly();
  readonly properties = this.propertyState.asReadonly();
  readonly rooms = this.roomState.asReadonly();
  readonly beds = this.bedState.asReadonly();
  readonly tenants = this.tenantState.asReadonly();
  readonly bills = this.billState.asReadonly();
  readonly menu = this.menuState.asReadonly();
  readonly assets = this.assetState.asReadonly();
  readonly foodPackages = this.foodPackageState.asReadonly();
  readonly spaceProposals = this.spaceProposalState.asReadonly();
  readonly pendingSpaceProposals = computed(() => this.spaceProposalState().filter((proposal) => proposal.status === 'Waiting for Approval'));
  readonly tickets = this.ticketState.asReadonly();
  readonly gatePasses = this.gatePassState.asReadonly();
  readonly rules = this.ruleState.asReadonly();
  readonly mealPreferences = this.mealPreferenceState.asReadonly();
  readonly approvedRules = computed(() => this.ruleState().filter((rule) => rule.status === 'Approved'));
  readonly pendingRules = computed(() => this.ruleState().filter((rule) => rule.status === 'Pending Admin Approval'));
  readonly pendingKycCount = computed(() => this.tenantState().filter((tenant) => tenant.kycStatus === 'Pending').length);
  readonly availableBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Available').length);
  readonly occupiedBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Occupied').length);
  readonly openTickets = computed(() => this.ticketState().filter((ticket) => ticket.status === 'Open' || ticket.status === 'In Progress').length);
  readonly pendingPasses = computed(() => this.gatePassState().filter((pass) => pass.status === 'Pending').length);
  readonly escalatedPassCount = computed(() => this.gatePassState().filter((pass) => pass.status === 'Pending' && pass.escalated).length);
  readonly monthlyBills: PgBill[] = [
    { month: 'November 2026', rent: 18000, electricity: 1240, status: 'Due' },
    { month: 'October 2026', rent: 18000, electricity: 1110, status: 'Paid' },
    { month: 'September 2026', rent: 18000, electricity: 980, status: 'Paid' },
    { month: 'August 2026', rent: 18000, electricity: 1075, status: 'Paid' }
  ];
  readonly outstandingDues = computed(() => this.monthlyBills
    .filter((bill) => bill.status === 'Due')
    .reduce((total, bill) => total + bill.rent + (this.bedEbIncluded('bed-101-a') ? 0 : bill.electricity), 0));

  private defaultFoodDays(): FoodPackageDay[] {
    return [
      { day: 'Monday', breakfast: 'Idli, sambar', lunch: 'Rajma rice', snacks: 'Tea, biscuits', dinner: 'Roti, paneer curry' },
      { day: 'Tuesday', breakfast: 'Poha, fruit', lunch: 'Veg biryani', snacks: 'Samosa, tea', dinner: 'Dal, jeera rice' },
      { day: 'Wednesday', breakfast: 'Paratha, curd', lunch: 'Chole, rice', snacks: 'Sprouts chaat', dinner: 'Veg noodles, soup' },
      { day: 'Thursday', breakfast: 'Upma, fruit', lunch: 'Kadhi, rice', snacks: 'Dhokla, tea', dinner: 'Roti, mixed veg' },
      { day: 'Friday', breakfast: 'Dosa, chutney', lunch: 'Dal khichdi', snacks: 'Sandwich, tea', dinner: 'Pulao, raita' },
      { day: 'Saturday', breakfast: 'Aloo paratha', lunch: 'Paneer rice', snacks: 'Fruit bowl', dinner: 'Roti, dal fry' },
      { day: 'Sunday', breakfast: 'Puri, bhaji', lunch: 'Special thali', snacks: 'Pakora, tea', dinner: 'Light khichdi' }
    ];
  }

  updatePropertyProfile(name: string, description: string, images: string[] = []): void {
    this.propertyProfileState.set({ name: name.trim() || 'Nestoria Living', description: description.trim(), images: [...images] });
  }

  managerPropertiesFor(email: string): Property[] {
    const manager = MOCK_STAFF.find((staff) => staff.role === 'Branch manager' && staff.email.toLowerCase() === email.trim().toLowerCase());
    if (!manager || manager.status !== 'Active') return [];
    return this.propertyState().filter((property) => manager.assignedProperties.includes(property.name) || property.manager === manager.name);
  }

  managerProfileFor(email: string): ManagerResidentProfile | undefined {
    return this.managerProfileState().find((profile) => profile.email === email.trim().toLowerCase());
  }

  updateManagerKyc(email: string, document: NonNullable<ManagerResidentProfile['kycDocument']>): void {
    this.managerProfileState.update((profiles) => profiles.map((profile) => profile.email === email.trim().toLowerCase()
      ? { ...profile, kycStatus: 'Pending', kycDocument: { ...document, status: 'Pending' } }
      : profile));
  }

  setManagerBedAssignment(email: string, bedId: string): void {
    const profile = this.managerProfileFor(email);
    const bed = this.bedState().find((item) => item.id === bedId);
    if (!profile || !bed || bed.propertyId !== profile.propertyId || bed.status !== 'Occupied' || bed.tenantName !== profile.name) return;
    this.managerProfileState.update((profiles) => profiles.map((item) => item.email === profile.email
      ? { ...item, roomNumber: bed.roomNumber, bedLabel: bed.label }
      : item));
  }

  upsertProperty(property: Property): void {
    this.propertyState.update((properties) => properties.some((item) => item.id === property.id)
      ? properties.map((item) => item.id === property.id ? { ...item, ...property } : item)
      : [...properties, property]);
  }

  removeProperty(propertyId: string): void {
    this.propertyState.update((properties) => properties.filter((property) => property.id !== propertyId));
  }

  upsertAsset(asset: InventoryAsset): void {
    this.assetState.update((assets) => assets.some((item) => item.id === asset.id)
      ? assets.map((item) => item.id === asset.id ? { ...item, ...asset } : item)
      : [asset, ...assets]);
  }

  upsertFoodPackage(foodPackage: FoodPackage): void {
    this.foodPackageState.update((packages) => packages.some((item) => item.id === foodPackage.id)
      ? packages.map((item) => item.id === foodPackage.id ? { ...foodPackage, days: foodPackage.days.map((day) => ({ ...day })) } : item)
      : [{ ...foodPackage, days: foodPackage.days.map((day) => ({ ...day })) }, ...packages]);
  }

  assignPropertyFoodPackage(propertyId: string, foodPackageId: string | null): void {
    this.propertyState.update((properties) => properties.map((property) => property.id === propertyId ? { ...property, foodPackageId } : property));
  }

  submitSpaceProposal(proposal: Omit<ManagerSpaceProposal, 'id' | 'createdAt' | 'status'>): ManagerSpaceProposal {
    const created: ManagerSpaceProposal = {
      ...proposal,
      id: `space-proposal-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'Waiting for Approval'
    };
    this.spaceProposalState.update((proposals) => [created, ...proposals]);
    return created;
  }

  resolveSpaceProposal(proposalId: string, status: 'Approved' | 'Rejected'): void {
    this.spaceProposalState.update((proposals) => proposals.map((proposal) => proposal.id === proposalId
      ? { ...proposal, status }
      : proposal));
  }

  setFeature(feature: PgFeature, enabled: boolean): void {
    this.featureState.update((features) => ({ ...features, [feature]: enabled }));
    if (feature === 'ebIncluded') {
      this.roomState.update((rooms) => rooms.map((room) => ({ ...room, ebIncluded: enabled, packageName: enabled ? 'Package 2 · Rent + EB included' : 'Package 1 · Rent + EB separate' })));
      this.bedPackageState.set({});
    }
  }

  bedEbIncluded(bedId: string): boolean {
    return this.bedPackageState()[bedId] ?? this.featureState().ebIncluded;
  }

  assignRoomPackage(roomId: string, ebIncluded: boolean): void {
    const room = this.roomState().find((item) => item.id === roomId);
    if (!room) return;
    this.roomState.update((rooms) => rooms.map((item) => item.id === roomId ? {
      ...item,
      ebIncluded,
      packageName: ebIncluded ? 'Package 2 · Rent + EB included' : 'Package 1 · Rent + EB separate'
    } : item));
    const roomBeds = this.bedState().filter((bed) => bed.propertyId === room.propertyId && bed.roomNumber === room.number);
    this.bedPackageState.update((packages) => {
      const next = { ...packages };
      roomBeds.forEach((bed) => { next[bed.id] = ebIncluded; });
      return next;
    });
  }

  assignBedPackage(bedId: string, ebIncluded: boolean): void {
    this.bedPackageState.update((packages) => ({ ...packages, [bedId]: ebIncluded }));
    this.bedState.update((beds) => beds.map((bed) => bed.id === bedId ? { ...bed, ebIncluded } : bed));
  }

  upsertRoom(room: Room): void {
    const synced: PgRoom = {
      ...room,
      packageName: room.packageName ?? (room.ebIncluded ? 'Package 2 · Rent + EB included' : 'Package 1 · Rent + EB separate'),
      ebIncluded: room.ebIncluded ?? this.featureState().ebIncluded
    };
    this.roomState.update((rooms) => rooms.some((item) => item.id === synced.id)
      ? rooms.map((item) => item.id === synced.id ? synced : item)
      : [synced, ...rooms]);
  }

  upsertBed(bed: Bed): void {
    this.bedState.update((beds) => beds.some((item) => item.id === bed.id)
      ? beds.map((item) => item.id === bed.id ? { ...item, ...bed } : item)
      : [bed, ...beds]);
    const ebIncluded = bed.ebIncluded;
    if (ebIncluded !== undefined) this.bedPackageState.update((packages) => ({ ...packages, [bed.id]: ebIncluded }));
  }

  upsertTenant(tenant: Tenant): void {
    this.tenantState.update((tenants) => tenants.some((item) => item.id === tenant.id)
      ? tenants.map((item) => item.id === tenant.id ? { ...item, ...tenant } : item)
      : [tenant, ...tenants]);
  }

  assignTenantToBed(propertyId: string, bedId: string, tenantId: string): boolean {
    const bed = this.bedState().find((item) => item.id === bedId && item.propertyId === propertyId);
    const tenant = this.tenantState().find((item) =>
      item.id === tenantId &&
      item.propertyId === propertyId &&
      item.status === 'Active' &&
      item.kycStatus === 'Verified');
    if (!bed || bed.status !== 'Available' || !tenant) return false;

    const pendingRoomId = this.roomState().find((room) => room.propertyId === propertyId && room.number === bed.roomNumber)?.id;
    const hasPendingChange = this.spaceProposalState().some((proposal) => {
      if (proposal.propertyId !== propertyId || proposal.status !== 'Waiting for Approval') return false;
      const payload = proposal.payload;
      return (payload.kind === 'edit-bed' && payload.bedId === bedId) ||
        (payload.kind === 'edit-room' && payload.roomId === pendingRoomId);
    });
    const alreadyAssigned = this.bedState().some((item) =>
      item.propertyId === propertyId &&
      item.status === 'Occupied' &&
      item.tenantName === tenant.name);
    if (hasPendingChange || alreadyAssigned) return false;

    this.upsertBed({ ...bed, status: 'Occupied', tenantName: tenant.name });
    this.upsertTenant({ ...tenant, roomNumber: bed.roomNumber, bedLabel: bed.label });
    const room = this.roomState().find((item) => item.propertyId === propertyId && item.number === bed.roomNumber);
    if (room) {
      const occupiedBeds = this.bedState().filter((item) =>
        item.propertyId === propertyId && item.roomNumber === bed.roomNumber && item.status === 'Occupied').length;
      this.upsertRoom({ ...room, occupiedBeds });
    }
    return true;
  }

  upsertMaintenanceTicket(ticket: MaintenanceTicket): void {
    this.ticketState.update((tickets) => tickets.some((item) => item.id === ticket.id)
      ? tickets.map((item) => item.id === ticket.id ? { ...item, ...ticket } : item)
      : [ticket, ...tickets]);
  }

  generateRooms(propertyId: string, propertyName: string, floorCount: number, roomsPerFloor: number, bedsPerRoom: number): number {
    const rooms: PgRoom[] = [];
    const beds: Bed[] = [];
    const existing = this.roomState().filter((room) => room.propertyId === propertyId);
    for (let floorOffset = 0; floorOffset < floorCount; floorOffset += 1) {
      const floor = floorOffset + 1;
      const floorRooms = existing.filter((room) => room.floor === floor).length + 1;
      for (let roomOffset = 0; roomOffset < roomsPerFloor; roomOffset += 1) {
        const number = `${floor}${String(floorRooms + roomOffset).padStart(2, '0')}`;
        const roomId = `demo-room-${Date.now()}-${floor}-${roomOffset}`;
        rooms.push({
          id: roomId, propertyId, propertyName, floor, number, type: bedsPerRoom === 1 ? 'Single' : bedsPerRoom === 2 ? 'Double' : bedsPerRoom === 3 ? 'Triple' : 'Dormitory',
          rent: bedsPerRoom === 1 ? 18000 : bedsPerRoom === 2 ? 13500 : 10500, totalBeds: bedsPerRoom, occupiedBeds: 0, maintenanceBeds: 0,
          packageName: this.featureState().ebIncluded ? 'Package 2 · Rent + EB included' : 'Package 1 · Rent + EB separate', ebIncluded: this.featureState().ebIncluded
        });
        for (let bedIndex = 0; bedIndex < bedsPerRoom; bedIndex += 1) {
          beds.push({ id: `${roomId}-bed-${bedIndex}`, propertyId, propertyName, roomNumber: number, label: String.fromCharCode(65 + bedIndex), status: 'Available' });
        }
      }
    }
    this.roomState.update((current) => [...rooms, ...current]);
    this.bedState.update((current) => [...beds, ...current]);
    return rooms.length;
  }

  addMaintenanceRequest(title: string, category: MaintenanceTicket['category']): void {
    this.ticketState.update((tickets) => [{
      id: `demo-ticket-${Date.now()}`, title, category, propertyName: 'Nestoria Koramangala', roomNumber: '101',
      raisedBy: 'Rohan Kapoor', assignedTo: 'Unassigned', priority: 'Medium', status: 'Open', createdAt: 'Just now'
    }, ...tickets]);
  }

  createMaintenanceTicket(ticket: Omit<MaintenanceTicket, 'id' | 'createdAt'>): void {
    this.upsertMaintenanceTicket({
      ...ticket,
      id: `ticket-${Date.now()}`,
      createdAt: new Date().toISOString()
    });
  }

  updateTicket(id: string, status: MaintenanceTicket['status']): void {
    this.ticketState.update((tickets) => tickets.map((ticket) => ticket.id === id ? { ...ticket, status } : ticket));
  }

  requestGatePass(type: GatePass['type'], requestedDate: string): void {
    this.gatePassState.update((passes) => [{
      id: `pass-${Date.now()}`, tenantName: 'Rohan Kapoor', propertyName: 'Nestoria Koramangala', type, requestedDate, status: 'Pending', escalated: false
    }, ...passes]);
  }

  createGatePass(pass: Pick<GatePass, 'tenantName' | 'propertyName' | 'type' | 'requestedDate' | 'requestedTime' | 'returnDate' | 'returnTime' | 'reason'>): void {
    this.gatePassState.update((passes) => [{
      ...pass,
      id: `pass-${Date.now()}`,
      createdAt: new Date().toISOString(),
      status: 'Pending',
      escalated: false,
      verified: false
    }, ...passes]);
  }

  updateGatePass(id: string, status: GatePass['status'], verified = false): boolean {
    if (status !== 'Pending' && !verified) return false;
    this.gatePassState.update((passes) => passes.map((pass) => pass.id === id ? { ...pass, status, escalated: false, verified } : pass));
    return true;
  }

  updateTenantKycStatus(tenantId: string, status: Tenant['kycStatus']): void {
    const documentStatus = status === 'Verified' ? 'Verified' : status === 'Rejected' ? 'Rejected' : 'Pending';
    this.tenantState.update((tenants) => tenants.map((tenant) => tenant.id === tenantId
      ? { ...tenant, kycStatus: status, kycDocument: tenant.kycDocument ? { ...tenant.kycDocument, status: documentStatus } : undefined }
      : tenant));
  }

  updateTenantKycDocument(tenantId: string, document: NonNullable<Tenant['kycDocument']>): void {
    this.tenantState.update((tenants) => tenants.map((tenant) => tenant.id === tenantId
      ? { ...tenant, kycStatus: 'Pending', kycDocument: { ...document, status: 'Pending' } }
      : tenant));
  }

  setBills(bills: RentBill[]): void {
    this.billState.set(bills.map((bill) => ({ ...bill })));
  }

  proposeRule(title: string, description: string, createdBy: PortalRole): void {
    this.ruleState.update((rules) => [{
      id: `rule-${Date.now()}`, title, description, createdBy, status: createdBy === 'Admin' ? 'Approved' : 'Pending Admin Approval'
    }, ...rules]);
  }

  approveRule(id: string): void {
    this.ruleState.update((rules) => rules.map((rule) => rule.id === id ? { ...rule, status: 'Approved' } : rule));
  }

  updateMenu(day: string, field: keyof Pick<MenuDay, 'breakfast' | 'lunch' | 'snacks' | 'dinner'>, value: string): void {
    this.menuState.update((menu) => menu.map((item) => item.day === day ? { ...item, [field]: value } : item));
  }

  toggleMealPreference(meal: string): void {
    this.mealPreferenceState.update((preferences) => ({ ...preferences, [meal]: !preferences[meal] }));
  }
}
