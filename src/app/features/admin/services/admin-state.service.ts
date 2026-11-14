import { computed, Injectable, signal } from '@angular/core';
import { AdminApiService } from './admin-api.service';
import { ActivityEvent, Bed, Expense, GatePass, InventoryAsset, KpiMetric, LedgerEntry, MaintenanceTicket, MenuDay, NewPropertyInput, Property, RentBill, Room, StaffMember, Tenant, Visitor } from '../models/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminStateService {
  private readonly propertyState = signal<Property[]>([]);
  private readonly roomState = signal<Room[]>([]);
  private readonly bedState = signal<Bed[]>([]);
  private readonly ledgerState = signal<LedgerEntry[]>([]);
  private readonly tenantState = signal<Tenant[]>([]);
  private readonly billState = signal<RentBill[]>([]);
  private readonly expenseState = signal<Expense[]>([]);
  private readonly ticketState = signal<MaintenanceTicket[]>([]);
  private readonly menuState = signal<MenuDay[]>([]);
  private readonly visitorState = signal<Visitor[]>([]);
  private readonly gatePassState = signal<GatePass[]>([]);
  private readonly assetState = signal<InventoryAsset[]>([]);
  private readonly staffState = signal<StaffMember[]>([]);
  private readonly activityState = signal<ActivityEvent[]>([]);

  readonly properties = this.propertyState.asReadonly();
  readonly rooms = this.roomState.asReadonly();
  readonly beds = this.bedState.asReadonly();
  readonly ledger = this.ledgerState.asReadonly();
  readonly tenants = this.tenantState.asReadonly();
  readonly bills = this.billState.asReadonly();
  readonly expenses = this.expenseState.asReadonly();
  readonly tickets = this.ticketState.asReadonly();
  readonly menu = this.menuState.asReadonly();
  readonly visitors = this.visitorState.asReadonly();
  readonly gatePasses = this.gatePassState.asReadonly();
  readonly assets = this.assetState.asReadonly();
  readonly staff = this.staffState.asReadonly();
  readonly activities = this.activityState.asReadonly();

  readonly totalBeds = computed(() => this.bedState().length);
  readonly occupiedBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Occupied').length);
  readonly availableBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Available').length);
  readonly maintenanceBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Maintenance').length);
  readonly reservedBeds = computed(() => this.bedState().filter((bed) => bed.status === 'Reserved').length);
  readonly activeTenants = computed(() => this.tenantState().filter((tenant) => tenant.status === 'Active').length);
  readonly occupancyRate = computed(() => this.totalBeds() ? Math.round((this.occupiedBeds() / this.totalBeds()) * 100) : 0);
  readonly pendingMaintenanceTickets = computed(() => this.ticketState().filter((ticket) => ticket.status === 'Open' || ticket.status === 'In Progress').length);
  readonly pendingRentDues = computed(() => this.billState().filter((bill) => bill.status !== 'Paid').reduce((total, bill) => total + bill.amount, 0));
  readonly totalRent = computed(() => this.ledgerState().filter((entry) => entry.type === 'Rent').reduce((total, entry) => total + entry.amount, 0));
  readonly totalUtilities = computed(() => this.ledgerState().filter((entry) => entry.type === 'Utility').reduce((total, entry) => total + entry.amount, 0));
  readonly totalMaintenance = computed(() => this.ledgerState().filter((entry) => entry.type === 'Maintenance').reduce((total, entry) => total + entry.amount, 0));

  readonly kpis = computed<KpiMetric[]>(() => [
    { label: 'Total properties', value: `${this.propertyState().length}`, detail: '2 active this month', trend: 'positive', icon: 'property' },
    { label: 'Active tenants', value: `${this.activeTenants()}`, detail: `${this.tenantState().filter((tenant) => tenant.kycStatus === 'Pending').length} KYC checks pending`, trend: 'positive', icon: 'tenant' },
    { label: 'Bed occupancy rate', value: `${this.occupancyRate()}%`, detail: `${this.availableBeds()} beds available`, trend: 'positive', icon: 'occupancy' },
    { label: 'Revenue collected', value: this.formatCompactCurrency(this.totalRent()), detail: '8.4% above last month', trend: 'positive', icon: 'revenue' },
    { label: 'Pending tickets', value: `${this.pendingMaintenanceTickets()}`, detail: `${this.maintenanceBeds()} beds under maintenance`, trend: 'warning', icon: 'ticket' }
  ]);

  constructor(private readonly adminApi: AdminApiService) {
    this.adminApi.getSnapshot().subscribe((snapshot) => {
      this.propertyState.set(snapshot.properties);
      this.roomState.set(snapshot.rooms);
      this.bedState.set(snapshot.beds);
      this.ledgerState.set(snapshot.ledger);
      this.tenantState.set(snapshot.tenants);
      this.billState.set(snapshot.bills);
      this.expenseState.set(snapshot.expenses);
      this.ticketState.set(snapshot.tickets);
      this.menuState.set(snapshot.menu);
      this.visitorState.set(snapshot.visitors);
      this.gatePassState.set(snapshot.gatePasses);
      this.assetState.set(snapshot.assets);
      this.staffState.set(snapshot.staff);
      this.activityState.set(snapshot.activities);
    });
  }

  addTenant(tenant: Tenant): void {
    this.tenantState.update((tenants) => [tenant, ...tenants]);
    this.activityState.update((activities) => [{ id: `activity-${Date.now()}`, type: 'Check-in', title: 'Tenant onboarding started', description: `${tenant.name} · ${tenant.propertyName}`, time: 'Just now' }, ...activities]);
  }

  updateTenant(tenantId: string, patch: Partial<Tenant>): void {
    this.tenantState.update((tenants) => tenants.map((tenant) => tenant.id === tenantId ? { ...tenant, ...patch } : tenant));
  }

  updateTicketStatus(ticketId: string, status: MaintenanceTicket['status']): void {
    this.ticketState.update((tickets) => tickets.map((ticket) => ticket.id === ticketId ? { ...ticket, status } : ticket));
  }

  updateTicketAssignee(ticketId: string, assignedTo: string): void {
    this.ticketState.update((tickets) => tickets.map((ticket) => ticket.id === ticketId ? { ...ticket, assignedTo } : ticket));
  }

  updateMenu(day: string, field: keyof Pick<MenuDay, 'breakfast' | 'lunch' | 'snacks' | 'dinner'>, value: string): void {
    this.menuState.update((menu) => menu.map((item) => item.day === day ? { ...item, [field]: value } : item));
  }

  addExpense(expense: Expense): void {
    this.expenseState.update((expenses) => [expense, ...expenses]);
  }

  updateBillStatus(billId: string, status: RentBill['status']): void {
    this.billState.update((bills) => bills.map((bill) => bill.id === billId ? { ...bill, status, transactionRef: status === 'Paid' ? `MANUAL-${Date.now()}` : bill.transactionRef } : bill));
  }

  checkOutVisitor(visitorId: string): void {
    this.visitorState.update((visitors) => visitors.map((visitor) => visitor.id === visitorId ? { ...visitor, status: 'Checked out', exitTime: 'Just now' } : visitor));
  }

  updateGatePassStatus(passId: string, status: GatePass['status']): void {
    this.gatePassState.update((passes) => passes.map((pass) => pass.id === passId ? { ...pass, status } : pass));
  }

  addStaff(staff: StaffMember): void {
    this.staffState.update((members) => [staff, ...members]);
  }

  updateStaffStatus(staffId: string, status: StaffMember['status']): void {
    this.staffState.update((members) => members.map((member) => member.id === staffId ? { ...member, status } : member));
  }

  updateBedStatus(bedId: string, status: Bed['status']): void {
    this.bedState.update((beds) => beds.map((bed) => bed.id === bedId ? { ...bed, status } : bed));
  }

  reassignBed(bedId: string, roomNumber: string): void {
    this.bedState.update((beds) => beds.map((bed) => bed.id === bedId ? { ...bed, roomNumber } : bed));
  }

  removeProperty(propertyId: string): void {
    this.propertyState.update((properties) => properties.filter((property) => property.id !== propertyId));
  }

  togglePropertyStatus(propertyId: string): void {
    this.propertyState.update((properties) => properties.map((property) => property.id === propertyId ? { ...property, status: property.status === 'Active' ? 'Paused' : 'Active' } : property));
  }

  assignPropertyManager(propertyId: string, manager: string): void {
    this.propertyState.update((properties) => properties.map((property) => property.id === propertyId ? { ...property, manager } : property));
  }

  addProperty(input: NewPropertyInput): void {
    const property: Property = {
      id: `property-${Date.now()}`,
      name: input.name,
      city: input.city,
      address: input.address,
      manager: input.manager,
      floors: input.floors,
      rooms: 0,
      occupancy: 0,
      monthlyRevenue: 0,
      status: 'Setup',
      createdAt: new Date().toISOString().slice(0, 10)
    };

    this.propertyState.update((properties) => [property, ...properties]);
  }

  formatCompactCurrency(amount: number): string {
    if (amount >= 10000000) return `₹${(amount / 10000000).toFixed(1)}Cr`;
    if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
    if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`;
    return `₹${amount}`;
  }
}
