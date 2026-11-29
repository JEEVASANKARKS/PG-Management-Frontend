import { computed, effect, inject, Injectable, signal, untracked } from '@angular/core';
import { AdminApiService } from './admin-api.service';
import { PgFeature, PgMockStateService } from '../../../core/pg-mock-state.service';
import { ActivityEvent, Bed, Expense, FoodPackage, FoodPackageDay, FoodVendor, GatePass, InventoryAsset, KpiMetric, LedgerEntry, ManagerOption, MaintenanceTicket, MenuDay, NewPropertyInput, Property, PropertyApiResponse, PropertyApiStatus, PropertyDashboardSummary, RentBill, Room, RoomElectricityEntry, StaffMember, Tenant, Visitor } from '../models/admin.models';

export interface RoomBatchInput {
  propertyId: string;
  propertyName: string;
  floorStart: number;
  floorEnd: number;
  roomsPerFloor: number;
  bedsPerRoom: number;
  rent: number;
  packageName: string;
  ebIncluded: boolean;
}

const DEFAULT_FOOD_DAYS: FoodPackageDay[] = [
  { day: 'Monday', breakfast: 'Idli, sambar', lunch: 'Rajma rice', snacks: 'Tea, biscuits', dinner: 'Roti, paneer curry' },
  { day: 'Tuesday', breakfast: 'Poha, fruit', lunch: 'Veg biryani', snacks: 'Samosa, tea', dinner: 'Dal, jeera rice' },
  { day: 'Wednesday', breakfast: 'Paratha, curd', lunch: 'Chole, rice', snacks: 'Sprouts chaat', dinner: 'Veg noodles, soup' },
  { day: 'Thursday', breakfast: 'Upma, fruit', lunch: 'Kadhi, rice', snacks: 'Dhokla, tea', dinner: 'Roti, mixed veg' },
  { day: 'Friday', breakfast: 'Dosa, chutney', lunch: 'Dal khichdi', snacks: 'Sandwich, tea', dinner: 'Pulao, raita' },
  { day: 'Saturday', breakfast: 'Aloo paratha', lunch: 'Paneer rice', snacks: 'Fruit bowl', dinner: 'Roti, dal fry' },
  { day: 'Sunday', breakfast: 'Puri, bhaji', lunch: 'Special thali', snacks: 'Pakora, tea', dinner: 'Light khichdi' }
];

@Injectable({ providedIn: 'root' })
export class AdminStateService {
  private readonly sharedState = inject(PgMockStateService);
  private readonly propertyState = signal<Property[]>([]);
  private readonly roomState = signal<Room[]>([]);
  private readonly bedState = signal<Bed[]>([]);
  private readonly ledgerState = signal<LedgerEntry[]>([]);
  private readonly billState = signal<RentBill[]>([]);
  private readonly roomElectricityState = signal<RoomElectricityEntry[]>([]);
  private readonly expenseState = signal<Expense[]>([]);
  private readonly visitorState = signal<Visitor[]>([]);
  private readonly assetState = signal<InventoryAsset[]>([]);
  private readonly staffState = signal<StaffMember[]>([]);
  private readonly activityState = signal<ActivityEvent[]>([]);
  private readonly foodPackageState = signal<FoodPackage[]>([
    { id: 'food-own-5', name: 'Homestyle Weekday Plan', source: 'Own', priceMonthly: 4200, daysPerWeek: 5, days: DEFAULT_FOOD_DAYS.slice(0, 5).map((day) => ({ ...day })) },
    { id: 'food-own-7', name: 'Daily Essentials Plan', source: 'Own', priceMonthly: 5600, daysPerWeek: 7, days: DEFAULT_FOOD_DAYS.map((day) => ({ ...day })) },
    { id: 'food-external-1', name: 'Green Bowl Vegetarian Plan', source: 'External', priceMonthly: 6200, daysPerWeek: 7, days: DEFAULT_FOOD_DAYS.map((day) => ({ ...day })), vendorId: 'vendor-1', vendorName: 'Green Bowl Catering' }
  ]);
  private readonly foodVendorState = signal<FoodVendor[]>([
    { id: 'vendor-1', name: 'Green Bowl Catering', contactName: 'Mira Rao', email: 'mira@greenbowl.example', phone: '+91 98888 12000', gstNumber: '29AABCU9603R1ZM', documentName: 'green-bowl-kyc.pdf', status: 'Verified' }
  ]);
  private readonly messModeState = signal<'Own' | 'External'>('Own');
  private readonly propertyDashboardState = signal<PropertyDashboardSummary>({ totalRegisteredBranches: 0, totalFloors: 0, totalRooms: 0, totalBedCapacity: 0 });
  private readonly propertiesLoadingState = signal(false);
  private readonly propertiesErrorState = signal<string | null>(null);
  private readonly managerState = signal<ManagerOption[]>([]);

  readonly properties = this.propertyState.asReadonly();
  readonly rooms = this.roomState.asReadonly();
  readonly beds = this.bedState.asReadonly();
  readonly ledger = this.ledgerState.asReadonly();
  readonly tenants = this.sharedState.tenants;
  readonly bills = this.sharedState.bills;
  readonly roomElectricityEntries = this.roomElectricityState.asReadonly();
  readonly expenses = this.expenseState.asReadonly();
  readonly tickets = this.sharedState.tickets;
  readonly menu = this.sharedState.menu;
  readonly visitors = this.visitorState.asReadonly();
  readonly gatePasses = this.sharedState.gatePasses;
  readonly assets = this.assetState.asReadonly();
  readonly staff = this.staffState.asReadonly();
  readonly activities = this.activityState.asReadonly();
  readonly foodPackages = this.foodPackageState.asReadonly();
  readonly foodVendors = this.foodVendorState.asReadonly();
  readonly messMode = this.messModeState.asReadonly();
  readonly features = this.sharedState.features;
  readonly rules = this.sharedState.rules;
  readonly pendingRules = this.sharedState.pendingRules;
  readonly approvedRules = this.sharedState.approvedRules;
  readonly pendingSpaceProposals = this.sharedState.pendingSpaceProposals;
  readonly escalatedPasses = computed(() => this.sharedState.gatePasses().filter((pass) => pass.escalated && pass.status === 'Pending'));
  readonly propertyDashboard = this.propertyDashboardState.asReadonly();
  readonly propertiesLoading = this.propertiesLoadingState.asReadonly();
  readonly propertiesError = this.propertiesErrorState.asReadonly();

  readonly managers = this.managerState.asReadonly();

  readonly totalBeds = computed(() => this.bedState().length);
  readonly occupiedBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Occupied').length);
  readonly availableBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Available').length);
  readonly maintenanceBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Maintenance').length);
  readonly reservedBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Reserved').length);
  readonly activeTenants = computed(() => this.sharedState.tenants().filter((tenant) => tenant.status === 'Active').length);
  readonly occupancyRate = computed(() => this.totalBeds() ? Math.round((this.occupiedBeds() / this.totalBeds()) * 100) : 0);
  readonly pendingMaintenanceTickets = computed(() => this.sharedState.tickets().filter((ticket) => ticket.status === 'Open' || ticket.status === 'In Progress').length);
  readonly pendingRentDues = computed(() => this.sharedState.bills().filter((bill) => bill.status !== 'Paid').reduce((total, bill) => total + bill.amount, 0));
  readonly totalRent = computed(() => this.ledgerState().filter((entry) => entry.type === 'Rent').reduce((total, entry) => total + entry.amount, 0));
  readonly totalUtilities = computed(() => this.ledgerState().filter((entry) => entry.type === 'Utility').reduce((total, entry) => total + entry.amount, 0));
  readonly totalMaintenance = computed(() => this.ledgerState().filter((entry) => entry.type === 'Maintenance').reduce((total, entry) => total + entry.amount, 0));

  readonly kpis = computed<KpiMetric[]>(() => [
    { label: 'Total properties', value: `${this.propertyState().length}`, detail: '2 active this month', trend: 'positive', icon: 'property' },
    { label: 'Active tenants', value: `${this.activeTenants()}`, detail: `${this.sharedState.tenants().filter((tenant) => tenant.kycStatus === 'Pending').length} KYC checks pending`, trend: 'positive', icon: 'tenant' },
    { label: 'Bed occupancy rate', value: `${this.occupancyRate()}%`, detail: `${this.availableBeds()} beds available`, trend: 'positive', icon: 'occupancy' },
    { label: 'Revenue collected', value: this.formatCompactCurrency(this.totalRent()), detail: '8.4% above last month', trend: 'positive', icon: 'revenue' },
    { label: 'Pending tickets', value: `${this.pendingMaintenanceTickets()}`, detail: `${this.maintenanceBeds()} beds under maintenance`, trend: 'warning', icon: 'ticket' }
  ]);

  constructor(private readonly adminApi: AdminApiService) {
    this.adminApi.getSnapshot().subscribe((snapshot) => {
      this.roomState.set(snapshot.rooms);
      this.bedState.set(snapshot.beds.map((bed) => ({
        ...bed,
        monthlyRent: bed.monthlyRent ?? snapshot.rooms.find((room) => room.propertyId === bed.propertyId && room.number === bed.roomNumber)?.rent
      })));
      this.ledgerState.set(snapshot.ledger);
      this.billState.set(snapshot.bills);
      this.sharedState.setBills(snapshot.bills);
      this.expenseState.set(snapshot.expenses);
      this.visitorState.set(snapshot.visitors);
      this.assetState.set(snapshot.assets);
      snapshot.assets.forEach((asset) => this.sharedState.upsertAsset(asset));
      this.staffState.set(snapshot.staff);
      this.activityState.set(snapshot.activities);
    });
    effect(() => {
      const sharedRooms = this.sharedState.rooms();
      const sharedBeds = this.sharedState.beds();
      untracked(() => {
        const currentRooms = new Map(this.roomState().map((room) => [room.id, room]));
        this.roomState.set(sharedRooms.map((room) => ({ ...currentRooms.get(room.id), ...room })));
        const currentBeds = new Map(this.bedState().map((bed) => [bed.id, bed]));
        this.bedState.set(sharedBeds.map((bed) => {
          const current = currentBeds.get(bed.id);
          const room = sharedRooms.find((item) => item.propertyId === bed.propertyId && item.number === bed.roomNumber);
          return {
            ...current,
            ...bed,
            monthlyRent: bed.monthlyRent ?? current?.monthlyRent ?? room?.rent
          };
        }));
      });
    });
    this.refreshProperties();
    this.adminApi.getManagers().subscribe({
      next: (managers) => this.managerState.set(managers.filter((manager) => manager.role.trim().toLowerCase() === 'manager')),
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to load branch managers.'))
    });
  }

  refreshProperties(): void {
    this.propertiesLoadingState.set(true);
    this.propertiesErrorState.set(null);
    this.adminApi.getProperties().subscribe({
      next: (properties) => {
        const mapped = properties.map((property) => this.mapProperty(property));
        this.propertyState.set(mapped);
        mapped.forEach((property) => this.sharedState.upsertProperty(property));
        this.propertiesLoadingState.set(false);
      },
      error: (error: unknown) => {
        this.propertiesLoadingState.set(false);
        this.propertiesErrorState.set(this.errorMessage(error, 'Unable to load properties from the server.'));
      }
    });

    this.adminApi.getPropertyDashboard().subscribe({
      next: (summary) => this.propertyDashboardState.set(summary),
      error: () => undefined
    });
  }

  loadProperty(propertyId: string): void {
    this.adminApi.getProperty(propertyId).subscribe({
      next: (property) => {
        const mapped = this.mapProperty(property);
        this.upsertProperty(mapped);
        this.sharedState.upsertProperty(mapped);
      },
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to load property details.'))
    });
  }

  addTenant(tenant: Tenant): void {
    this.sharedState.upsertTenant(tenant);
    this.activityState.update((activities) => [{ id: `activity-${Date.now()}`, type: 'Check-in', title: 'Tenant onboarding started', description: `${tenant.name} · ${tenant.propertyName}`, time: 'Just now' }, ...activities]);
  }

  updateTenant(tenantId: string, patch: Partial<Tenant>): void {
    const tenant = this.sharedState.tenants().find((item) => item.id === tenantId);
    if (tenant) this.sharedState.upsertTenant({ ...tenant, ...patch });
  }

  updateTenantKyc(tenantId: string, status: Tenant['kycStatus']): void {
    const tenant = this.sharedState.tenants().find((item) => item.id === tenantId);
    if (!tenant) return;
    this.sharedState.upsertTenant({
      ...tenant,
      kycStatus: status,
      kycDocument: tenant.kycDocument ? { ...tenant.kycDocument, status } : undefined
    });
  }

  addMaintenanceTicket(ticket: MaintenanceTicket): void {
    this.sharedState.upsertMaintenanceTicket(ticket);
  }

  updateTicketStatus(ticketId: string, status: MaintenanceTicket['status']): void {
    const ticket = this.sharedState.tickets().find((item) => item.id === ticketId);
    if (ticket) this.sharedState.upsertMaintenanceTicket({ ...ticket, status });
  }

  updateTicketAssignee(ticketId: string, assignedTo: string): void {
    const ticket = this.sharedState.tickets().find((item) => item.id === ticketId);
    if (ticket) this.sharedState.upsertMaintenanceTicket({ ...ticket, assignedTo });
  }

  updateMenu(day: string, field: keyof Pick<MenuDay, 'breakfast' | 'lunch' | 'snacks' | 'dinner'>, value: string): void {
    this.sharedState.updateMenu(day, field, value);
  }

  addExpense(expense: Expense): void {
    this.expenseState.update((expenses) => [expense, ...expenses]);
  }

  updateBillStatus(billId: string, status: RentBill['status']): void {
    this.billState.update((bills) => bills.map((bill) => bill.id === billId ? { ...bill, status, transactionRef: status === 'Paid' ? `MANUAL-${Date.now()}` : bill.transactionRef } : bill));
    this.sharedState.setBills(this.billState());
  }

  generateBills(month: string): number {
    const activeTenants = this.sharedState.tenants().filter((tenant) => tenant.status === 'Active');
    const currentBills = this.billState();
    const newBills = activeTenants
      .filter((tenant) => !currentBills.some((bill) => bill.tenantId === tenant.id && bill.month === month))
      .map((tenant, index): RentBill => {
        const roomEntry = this.roomElectricityState().find((entry) => entry.month === month && entry.propertyId === tenant.propertyId && entry.roomNumber === tenant.roomNumber);
        const tenantBed = this.bedState().find((bed) => bed.propertyId === tenant.propertyId && bed.roomNumber === tenant.roomNumber && bed.label === tenant.bedLabel);
        const tenantRoom = this.roomState().find((room) => room.propertyId === tenant.propertyId && room.number === tenant.roomNumber);
        const ebIncluded = tenantBed?.ebIncluded ?? tenantRoom?.ebIncluded ?? this.features().ebIncluded;
        const electricity = roomEntry
          ? ebIncluded ? 0 : this.roomElectricityShare(tenant, roomEntry.totalAmount, activeTenants)
          : ebIncluded ? 0 : 980 + index * 135;
        const gstEnabled = this.features().enableGst;
        const gstIncluded = gstEnabled && this.features().gstIncluded;
        const gstRate = gstEnabled ? 5 : 0;
        const baseRent = tenantBed?.monthlyRent ?? tenant.monthlyRent;
        const rentBeforeGst = gstIncluded ? Math.round(baseRent * 100 / (100 + gstRate)) : baseRent;
        const taxableAmount = baseRent + (ebIncluded ? 0 : electricity);
        const gstAmount = gstEnabled
          ? gstIncluded ? baseRent - rentBeforeGst : Math.round(taxableAmount * gstRate / 100)
          : 0;
        const totalAmount = gstIncluded
          ? baseRent + (ebIncluded ? 0 : electricity)
          : baseRent + (ebIncluded ? 0 : electricity) + gstAmount;
        return {
          id: `bill-${Date.now()}-${index}`,
          tenantId: tenant.id,
          tenantName: tenant.name,
          propertyName: tenant.propertyName,
          month,
          amount: totalAmount,
          dueDate: new Date().toISOString().slice(0, 10),
          status: 'Pending',
          baseRent,
          electricity,
          ebIncluded,
          gstIncluded,
          gstRate,
          gstAmount,
          totalAmount,
          propertyId: tenant.propertyId,
          roomNumber: tenant.roomNumber
        };
      });
    this.billState.update((bills) => [...newBills, ...bills]);
    this.sharedState.setBills(this.billState());
    return newBills.length;
  }

  recordRoomElectricityBill(month: string, propertyId: string, roomNumber: string, totalAmount: number): void {
    if (!Number.isFinite(totalAmount) || totalAmount < 0) throw new Error('Enter a non-negative electricity bill amount.');
    const property = this.propertyState().find((item) => item.id === propertyId);
    if (!property || !this.roomState().some((room) => room.propertyId === propertyId && room.number === roomNumber)) {
      throw new Error('Select a valid property and room before recording electricity.');
    }
    const activeOccupants = this.sharedState.tenants().filter((tenant) =>
      tenant.propertyId === propertyId &&
      tenant.roomNumber === roomNumber &&
      tenant.status === 'Active');
    const occupants = activeOccupants.filter((tenant) => !this.isTenantEbIncluded(tenant)).length;
    const entry: RoomElectricityEntry = {
      id: `${propertyId}-${roomNumber}-${month}`,
      propertyId,
      propertyName: property.name,
      roomNumber,
      month,
      totalAmount,
      occupantCount: occupants
    };
    this.roomElectricityState.update((entries) => entries.some((item) => item.id === entry.id)
      ? entries.map((item) => item.id === entry.id ? entry : item)
      : [entry, ...entries]);

    this.billState.update((bills) => bills.map((bill) => {
      const tenant = this.sharedState.tenants().find((item) => item.id === bill.tenantId);
      if (bill.month !== month || tenant?.propertyId !== propertyId || tenant.roomNumber !== roomNumber) return bill;
      const bed = this.bedState().find((item) => item.propertyId === propertyId && item.roomNumber === roomNumber && item.label === tenant.bedLabel);
      const room = this.roomState().find((item) => item.propertyId === propertyId && item.number === roomNumber);
      const ebIncluded = bed?.ebIncluded ?? room?.ebIncluded ?? this.features().ebIncluded;
      const electricity = ebIncluded ? 0 : this.roomElectricityShare(tenant, totalAmount, activeOccupants);
      const baseRent = bill.baseRent ?? bed?.monthlyRent ?? tenant.monthlyRent;
      const gstRate = bill.gstRate ?? (this.features().enableGst ? 5 : 0);
      const gstIncluded = bill.gstIncluded ?? (this.features().enableGst && this.features().gstIncluded);
      const gstAmount = gstRate
        ? gstIncluded
          ? baseRent - Math.round(baseRent * 100 / (100 + gstRate))
          : Math.round((baseRent + (ebIncluded ? 0 : electricity)) * gstRate / 100)
        : 0;
      const total = baseRent + (ebIncluded ? 0 : electricity) + (gstIncluded ? 0 : gstAmount);
      return { ...bill, propertyId, roomNumber, baseRent, electricity, ebIncluded, gstRate, gstIncluded, gstAmount, totalAmount: total, amount: total };
    }));
    this.sharedState.setBills(this.billState());
  }

  private isTenantEbIncluded(tenant: Tenant): boolean {
    const bed = this.bedState().find((item) =>
      item.propertyId === tenant.propertyId && item.roomNumber === tenant.roomNumber && item.label === tenant.bedLabel);
    const room = this.roomState().find((item) => item.propertyId === tenant.propertyId && item.number === tenant.roomNumber);
    return bed?.ebIncluded ?? room?.ebIncluded ?? this.features().ebIncluded;
  }

  private roomElectricityShare(tenant: Tenant, totalAmount: number, activeTenants: Tenant[]): number {
    const separateEbOccupants = activeTenants
      .filter((item) =>
        item.propertyId === tenant.propertyId &&
        item.roomNumber === tenant.roomNumber &&
        !this.isTenantEbIncluded(item))
      .sort((first, second) =>
        first.bedLabel.localeCompare(second.bedLabel, undefined, { numeric: true }) ||
        first.id.localeCompare(second.id));
    const occupantIndex = separateEbOccupants.findIndex((item) => item.id === tenant.id);
    if (occupantIndex < 0 || !separateEbOccupants.length) return 0;
    const totalCents = Math.round(totalAmount * 100);
    const baseCents = Math.floor(totalCents / separateEbOccupants.length);
    const remainderCents = totalCents % separateEbOccupants.length;
    return (baseCents + (occupantIndex < remainderCents ? 1 : 0)) / 100;
  }

  checkOutVisitor(visitorId: string): void {
    this.visitorState.update((visitors) => visitors.map((visitor) => visitor.id === visitorId ? { ...visitor, status: 'Checked out', exitTime: 'Just now' } : visitor));
  }

  addVisitor(visitor: Visitor): void {
    this.visitorState.update((visitors) => [visitor, ...visitors]);
  }

  updateGatePassStatus(passId: string, status: GatePass['status'], verified = false): boolean {
    return this.sharedState.updateGatePass(passId, status, verified);
  }

  addAsset(asset: InventoryAsset): void {
    this.assetState.update((assets) => [asset, ...assets]);
    this.sharedState.upsertAsset(asset);
  }

  updateAsset(assetId: string, patch: Partial<InventoryAsset>): void {
    this.assetState.update((assets) => assets.map((asset) => asset.id === assetId ? { ...asset, ...patch } : asset));
    const updated = this.assetState().find((asset) => asset.id === assetId);
    if (updated) this.sharedState.upsertAsset(updated);
  }

  addStaff(staff: StaffMember): void {
    this.staffState.update((members) => [staff, ...members]);
  }

  updateStaffStatus(staffId: string, status: StaffMember['status']): void {
    this.staffState.update((members) => members.map((member) => member.id === staffId ? { ...member, status } : member));
  }

  updateBedStatus(bedId: string, status: Bed['status']): void {
    this.updateBed(bedId, { status });
  }

  reassignBed(bedId: string, roomNumber: string): void {
    this.bedState.update((beds) => beds.map((bed) => bed.id === bedId ? { ...bed, roomNumber } : bed));
    const updatedBed = this.bedState().find((bed) => bed.id === bedId);
    if (updatedBed) this.sharedState.upsertBed(updatedBed);
  }

  updateBed(bedId: string, patch: Partial<Bed>): void {
    this.bedState.update((beds) => beds.map((bed) => bed.id === bedId ? { ...bed, ...patch } : bed));
    const updatedBed = this.bedState().find((bed) => bed.id === bedId);
    if (!updatedBed) return;
    const updatedRoom = this.roomState().find((room) => room.propertyId === updatedBed.propertyId && room.number === updatedBed.roomNumber);
    if (updatedRoom) {
      const roomBeds = this.bedState().filter((bed) => bed.propertyId === updatedBed.propertyId && bed.roomNumber === updatedBed.roomNumber);
      this.roomState.update((rooms) => rooms.map((room) => room.id === updatedRoom.id ? {
        ...room,
        occupiedBeds: roomBeds.filter((bed) => bed.status === 'Occupied').length,
        maintenanceBeds: roomBeds.filter((bed) => bed.status === 'Maintenance').length
      } : room));
      const roomAfterUpdate = this.roomState().find((room) => room.id === updatedRoom.id);
      if (roomAfterUpdate) this.sharedState.upsertRoom(roomAfterUpdate);
    }
    this.sharedState.upsertBed(updatedBed);
  }

  assignTenantToBed(bedId: string, tenantId: string | null): boolean {
    const bed = this.bedState().find((item) => item.id === bedId);
    if (!bed) return false;
    const tenant = tenantId ? this.sharedState.tenants().find((item) => item.id === tenantId && item.propertyId === bed.propertyId) : undefined;
    if (tenantId && !tenant) return false;
    if (tenant) {
      const currentBed = this.bedState().find((item) => item.propertyId === tenant.propertyId && item.status === 'Occupied' && item.tenantName === tenant.name);
      if (currentBed && currentBed.id !== bed.id) this.updateBed(currentBed.id, { status: 'Available', tenantName: undefined });
    }
    this.updateBed(bedId, {
      status: tenant ? 'Occupied' : 'Available',
      tenantName: tenant?.name,
      monthlyRent: tenant?.monthlyRent ?? bed.monthlyRent
    });
    if (tenant) this.updateTenant(tenant.id, { roomNumber: bed.roomNumber, bedLabel: bed.label });
    return true;
  }

  addPropertyFloor(propertyId: string): void {
    const property = this.propertyState().find((item) => item.id === propertyId);
    if (!property) throw new Error('Select a property before adding a floor.');
    const totalFloors = property.floors + 1;
    this.adminApi.updatePropertyFloors(propertyId, totalFloors).subscribe({
      next: () => {
        const updated = { ...property, floors: totalFloors };
        this.upsertProperty(updated);
        this.sharedState.upsertProperty(updated);
        this.propertyDashboardState.update((summary) => ({ ...summary, totalFloors: summary.totalFloors + 1 }));
      },
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to add a property floor.'))
    });
  }

  addRoomBatch(input: RoomBatchInput): number {
    const values = [input.floorStart, input.floorEnd, input.roomsPerFloor, input.bedsPerRoom, input.rent];
    if (values.some((value) => !Number.isInteger(value) || value < 1) || input.floorEnd < input.floorStart) {
      throw new Error('Choose a valid floor range, room count, bed capacity, and rent.');
    }
    const property = this.propertyState().find((item) => item.id === input.propertyId);
    if (!property) throw new Error('Select a property from the registry before generating rooms.');
    if (input.floorEnd > property.floors) throw new Error(`The selected property has ${property.floors} floors.`);

    const packageName = input.packageName.trim() || (input.ebIncluded ? 'Package 2 · Rent + EB included' : 'Package 1 · Rent + EB separate');
    const addedRooms: Room[] = [];
    const addedBeds: Bed[] = [];
    for (let floor = input.floorStart; floor <= input.floorEnd; floor += 1) {
      const currentRooms = this.roomState().filter((room) => room.propertyId === input.propertyId && room.floor === floor);
      const nextRoomIndex = currentRooms.reduce((highest, room) => Math.max(highest, Number(room.number) % 100), 0) + 1;
      for (let roomOffset = 0; roomOffset < input.roomsPerFloor; roomOffset += 1) {
        const sequence = nextRoomIndex + roomOffset;
        const number = `${floor}${String(sequence).padStart(2, '0')}`;
        const id = `room-${Date.now()}-${floor}-${sequence}`;
        addedRooms.push({
          id,
          propertyId: input.propertyId,
          propertyName: input.propertyName,
          floor,
          number,
          type: input.bedsPerRoom === 1 ? 'Single' : input.bedsPerRoom === 2 ? 'Double' : input.bedsPerRoom === 3 ? 'Triple' : 'Dormitory',
          rent: input.rent,
          totalBeds: input.bedsPerRoom,
          occupiedBeds: 0,
          maintenanceBeds: 0,
          packageName,
          ebIncluded: input.ebIncluded
        });
        for (let bedIndex = 0; bedIndex < input.bedsPerRoom; bedIndex += 1) {
          addedBeds.push({
            id: `${id}-bed-${bedIndex + 1}`,
            propertyId: input.propertyId,
            propertyName: input.propertyName,
            roomNumber: number,
            label: String.fromCharCode(65 + bedIndex),
            status: 'Available',
            monthlyRent: input.rent,
            ebIncluded: input.ebIncluded,
            packageName
          });
        }
      }
    }
    this.roomState.update((rooms) => [...addedRooms, ...rooms]);
    this.bedState.update((beds) => [...addedBeds, ...beds]);
    addedRooms.forEach((room) => this.sharedState.upsertRoom(room));
    addedBeds.forEach((bed) => this.sharedState.upsertBed(bed));
    this.adjustPropertyInventory(input.propertyId, addedRooms.length, addedBeds.length);
    return addedRooms.length;
  }

  updateRoom(roomId: string, patch: Partial<Room>): boolean {
    const room = this.roomState().find((item) => item.id === roomId);
    if (!room) return false;
    const previousCapacity = room.totalBeds;
    const currentBeds = this.bedState().filter((bed) => bed.propertyId === room.propertyId && bed.roomNumber === room.number);
    const nextCapacity = patch.totalBeds ?? room.totalBeds;
    const occupiedCount = currentBeds.filter((bed) => bed.status === 'Occupied' || bed.status === 'Reserved').length;
    if (nextCapacity < occupiedCount) return false;
    const nextNumber = patch.number ?? room.number;
    const duplicateRoom = this.roomState().some((item) => item.id !== roomId && item.propertyId === room.propertyId && item.number === nextNumber);
    if (duplicateRoom) return false;

    const roomType = nextCapacity === 1 ? 'Single' : nextCapacity === 2 ? 'Double' : nextCapacity === 3 ? 'Triple' : 'Dormitory';
    this.roomState.update((rooms) => rooms.map((item) => item.id === roomId ? { ...item, ...patch, type: patch.type ?? roomType } : item));
    if (patch.ebIncluded !== undefined || patch.packageName !== undefined) {
      this.bedState.update((beds) => beds.map((bed) => {
        if (bed.propertyId !== room.propertyId || bed.roomNumber !== room.number || bed.ebIncluded !== undefined) return bed;
        return {
          ...bed,
          ebIncluded: patch.ebIncluded ?? room.ebIncluded ?? this.features().ebIncluded,
          packageName: patch.packageName ?? room.packageName
        };
      }));
    }
    if (nextNumber !== room.number) {
      this.bedState.update((beds) => beds.map((bed) => bed.propertyId === room.propertyId && bed.roomNumber === room.number ? { ...bed, roomNumber: nextNumber } : bed));
    }
    if (nextCapacity > currentBeds.length) {
      const newBeds = Array.from({ length: nextCapacity - currentBeds.length }, (_, index): Bed => ({
        id: `${room.id}-bed-${Date.now()}-${index}`,
        propertyId: room.propertyId,
        propertyName: room.propertyName,
        roomNumber: nextNumber,
        label: String.fromCharCode(65 + currentBeds.length + index),
        status: 'Available',
        monthlyRent: patch.rent ?? room.rent,
        ebIncluded: patch.ebIncluded ?? room.ebIncluded
      }));
      this.bedState.update((beds) => [...newBeds, ...beds]);
    } else if (nextCapacity < currentBeds.length) {
      const removableIds = currentBeds
        .filter((bed) => bed.status === 'Available' || bed.status === 'Maintenance')
        .slice(0, currentBeds.length - nextCapacity)
        .map((bed) => bed.id);
      this.bedState.update((beds) => beds.filter((bed) => !removableIds.includes(bed.id)));
    }
    const updatedRoom = this.roomState().find((item) => item.id === roomId);
    if (updatedRoom) this.sharedState.upsertRoom(updatedRoom);
    this.bedState().filter((bed) => bed.propertyId === room.propertyId && bed.roomNumber === nextNumber).forEach((bed) => this.sharedState.upsertBed(bed));
    if (nextCapacity !== previousCapacity) this.adjustPropertyInventory(room.propertyId, 0, nextCapacity - previousCapacity);
    return true;
  }

  private adjustPropertyInventory(propertyId: string, roomDelta: number, bedDelta: number): void {
    this.adminApi.updatePropertyInventory(propertyId, roomDelta, bedDelta).subscribe({
      next: () => {
        this.propertyState.update((properties) => properties.map((property) => property.id === propertyId
          ? {
              ...property,
              rooms: Math.max(0, property.rooms + roomDelta),
              totalCapacity: Math.max(0, (property.totalCapacity ?? 0) + bedDelta)
            }
          : property));
        this.propertyDashboardState.update((summary) => ({
          ...summary,
          totalRooms: Math.max(0, summary.totalRooms + roomDelta),
          totalBedCapacity: Math.max(0, summary.totalBedCapacity + bedDelta)
        }));
      },
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to update property room and bed totals.'))
    });
  }

  setFeature(feature: PgFeature, enabled: boolean): void {
    this.sharedState.setFeature(feature, enabled);
  }

  approveRule(ruleId: string): void {
    this.sharedState.approveRule(ruleId);
  }

  reviewSpaceProposal(proposalId: string, approved: boolean): void {
    const proposal = this.sharedState.spaceProposals().find((item) => item.id === proposalId);
    if (!proposal || proposal.status !== 'Waiting for Approval') return;
    if (!approved) {
      this.sharedState.resolveSpaceProposal(proposalId, 'Rejected');
      return;
    }

    const payload = proposal.payload;
    switch (payload.kind) {
      case 'add-floor': {
        const property = this.propertyState().find((item) => item.id === proposal.propertyId);
        const floor = payload.floor;
        if (!property || floor !== property.floors + 1) {
          this.propertiesErrorState.set('This floor request is out of date. Refresh the property record before approving it.');
          return;
        }
        this.adminApi.updatePropertyFloors(property.id, floor).subscribe({
          next: () => {
            const updated = { ...property, floors: floor };
            this.upsertProperty(updated);
            this.sharedState.upsertProperty(updated);
            this.propertyDashboardState.update((summary) => ({ ...summary, totalFloors: summary.totalFloors + 1 }));
            this.sharedState.resolveSpaceProposal(proposalId, 'Approved');
          },
          error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to approve the floor request.'))
        });
        return;
      }
      case 'edit-room': {
        const room = this.roomState().find((item) => item.id === payload.roomId && item.propertyId === proposal.propertyId);
        if (!room || !this.updateRoom(room.id, {
          rent: payload.rent,
          totalBeds: payload.totalBeds,
          packageName: payload.packageName,
          ebIncluded: payload.ebIncluded,
          floor: payload.floor,
          type: payload.type
        })) {
          this.propertiesErrorState.set('This room change cannot be applied because the room is missing or its capacity conflicts with current bed assignments.');
          return;
        }
        this.bedState().filter((bed) => bed.propertyId === room.propertyId && bed.roomNumber === room.number)
          .forEach((bed) => this.updateBed(bed.id, { monthlyRent: payload.rent }));
        this.sharedState.resolveSpaceProposal(proposalId, 'Approved');
        return;
      }
      case 'add-room': {
        if (this.roomState().some((room) => room.propertyId === proposal.propertyId && room.number === payload.room.number)) {
          this.propertiesErrorState.set(`Room ${payload.room.number} already exists in ${proposal.propertyName}.`);
          return;
        }
        this.roomState.update((rooms) => [payload.room, ...rooms]);
        this.bedState.update((beds) => [...payload.beds, ...beds]);
        this.sharedState.upsertRoom(payload.room);
        payload.beds.forEach((bed) => this.sharedState.upsertBed(bed));
        this.adjustPropertyInventory(proposal.propertyId, 1, payload.beds.length);
        this.sharedState.resolveSpaceProposal(proposalId, 'Approved');
        return;
      }
      case 'add-bed': {
        const bed = payload.bed;
        if (!this.roomState().some((room) => room.propertyId === bed.propertyId && room.number === bed.roomNumber) ||
            this.bedState().some((item) => item.propertyId === bed.propertyId && item.roomNumber === bed.roomNumber && item.label === bed.label)) {
          this.propertiesErrorState.set('This bed cannot be added because its room is missing or that bed label already exists.');
          return;
        }
        this.bedState.update((beds) => [bed, ...beds]);
        this.roomState.update((rooms) => rooms.map((room) => room.propertyId === bed.propertyId && room.number === bed.roomNumber
          ? { ...room, totalBeds: room.totalBeds + 1 }
          : room));
        const room = this.roomState().find((item) => item.propertyId === bed.propertyId && item.number === bed.roomNumber);
        if (room) this.sharedState.upsertRoom(room);
        this.sharedState.upsertBed(bed);
        this.adjustPropertyInventory(bed.propertyId, 0, 1);
        this.sharedState.resolveSpaceProposal(proposalId, 'Approved');
        return;
      }
      case 'edit-bed': {
        const bed = this.bedState().find((item) => item.id === payload.bedId && item.propertyId === proposal.propertyId);
        const tenant = payload.tenantId
          ? this.sharedState.tenants().find((item) => item.id === payload.tenantId && item.propertyId === proposal.propertyId && item.kycStatus === 'Verified')
          : undefined;
        if (!bed || (payload.tenantId && !tenant)) {
          this.propertiesErrorState.set('This bed change cannot be applied because the bed or verified tenant record is no longer available.');
          return;
        }
        this.updateBed(bed.id, {
          status: payload.status,
          tenantName: tenant?.name ?? (payload.status === 'Available' ? undefined : payload.tenantName),
          label: payload.label ?? bed.label,
          monthlyRent: payload.monthlyRent ?? bed.monthlyRent,
          ebIncluded: payload.ebIncluded ?? bed.ebIncluded
        });
        if (payload.managerEmail) this.sharedState.setManagerBedAssignment(payload.managerEmail, bed.id);
        this.sharedState.resolveSpaceProposal(proposalId, 'Approved');
        return;
      }
    }
  }

  setMessMode(mode: 'Own' | 'External'): void {
    this.messModeState.set(mode);
  }

  addFoodVendor(vendor: FoodVendor): void {
    this.foodVendorState.update((vendors) => [vendor, ...vendors]);
  }

  updateFoodVendorStatus(vendorId: string, status: FoodVendor['status']): void {
    this.foodVendorState.update((vendors) => vendors.map((vendor) => vendor.id === vendorId ? { ...vendor, status } : vendor));
  }

  addFoodPackage(foodPackage: FoodPackage): void {
    this.foodPackageState.update((packages) => [foodPackage, ...packages]);
    this.sharedState.upsertFoodPackage(foodPackage);
  }

  assignFoodPackage(propertyId: string, foodPackageId: string | null): void {
    this.adminApi.assignFoodPackage(propertyId, foodPackageId).subscribe({
      next: () => {
        this.propertyState.update((properties) => properties.map((property) => property.id === propertyId ? { ...property, foodPackageId } : property));
        this.sharedState.assignPropertyFoodPackage(propertyId, foodPackageId);
      },
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to assign food package.'))
    });
  }

  removeProperty(propertyId: string): void {
    this.adminApi.deleteProperty(propertyId).subscribe({
      next: () => {
        this.propertyState.update((properties) => properties.filter((property) => property.id !== propertyId));
        this.sharedState.removeProperty(propertyId);
        this.propertyDashboardState.update((summary) => ({ ...summary, totalRegisteredBranches: Math.max(0, summary.totalRegisteredBranches - 1) }));
      },
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to delete property.'))
    });
  }

  togglePropertyStatus(propertyId: string): void {
    const property = this.propertyState().find((item) => item.id === propertyId);
    if (!property) return;
    const status: PropertyApiStatus = property.status === 'Active' ? 'PAUSED' : 'ACTIVE';
    this.adminApi.updatePropertyStatus(propertyId, status).subscribe({
      next: () => this.loadProperty(propertyId),
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to change property status.'))
    });
  }

  assignPropertyManager(propertyId: string, managerId: number | null): void {
    this.adminApi.assignPropertyManager(propertyId, managerId).subscribe({
      next: () => this.loadProperty(propertyId),
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to assign property manager.'))
    });
  }

  addProperty(input: NewPropertyInput): void {
    this.adminApi.createProperty(input).subscribe({
      next: () => this.refreshProperties(),
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to create property.'))
    });
  }

  updateProperty(propertyId: string, input: NewPropertyInput): void {
    this.adminApi.updateProperty(propertyId, input).subscribe({
      next: () => this.refreshProperties(),
      error: (error: unknown) => this.propertiesErrorState.set(this.errorMessage(error, 'Unable to update property.'))
    });
  }

  formatCompactCurrency(amount: number): string {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
    return `₹${amount}`;
  }
  private mapProperty(property: PropertyApiResponse): Property {
    const utilities = property.utilities ?? [];
    const status = property.status === 'ACTIVE' ? 'Active' : property.status === 'INACTIVE' ? 'Inactive' : property.status === 'IN_PROGRESS' ? 'In progress' : 'Paused';
    return {
      id: String(property.id),
      name: property.propertyName,
      city: property.city,
      address: [property.addressLine1, property.addressLine2, property.city, property.state, property.pincode].filter(Boolean).join(', '),
      addressLine1: property.addressLine1,
      addressLine2: property.addressLine2 ?? '',
      state: property.state,
      pincode: property.pincode,
      manager: property.managerName ?? 'Not assigned',
      managerId: property.managerId ?? undefined,
      managerContactNumber: property.managerContactNumber ?? undefined,
      floors: property.totalFloors,
      rooms: property.totalRooms,
      totalCapacity: property.totalCapacity,
      foodPackageId: property.foodPackageId ?? null,
      occupancy: 0,
      monthlyRevenue: 0,
      status,
      createdAt: property.createdAt,
      utilityIds: utilities.map((utility) => utility.utilityId),
      utilities
    };
  }

  private upsertProperty(property: Property, prepend = false): void {
    this.propertyState.update((properties) => {
      const exists = properties.some((item) => item.id === property.id);
      if (exists) return properties.map((item) => item.id === property.id ? property : item);
      return prepend ? [property, ...properties] : [...properties, property];
    });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (typeof error === 'object' && error !== null && 'error' in error) {
      const apiError = (error as { error?: { message?: string } }).error;
      if (apiError?.message) return apiError.message;
    }
    return fallback;
  }
}
