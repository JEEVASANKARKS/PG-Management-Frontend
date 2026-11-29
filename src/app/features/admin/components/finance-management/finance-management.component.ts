import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { Expense, Property, RentBill, Room, Tenant } from '../../models/admin.models';

@Component({
  selector: 'app-finance-management',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './finance-management.component.html'
})
export class FinanceManagementComponent {
  readonly state = inject(AdminStateService);
  private readonly fb = inject(FormBuilder);
  readonly expenseForm = this.fb.nonNullable.group({
    category: ['Electricity' as Expense['category'], Validators.required],
    description: ['', Validators.required],
    amount: [0, [Validators.required, Validators.min(1)]],
    propertyName: ['Nestoria Koramangala', Validators.required]
  });
  billsGenerated = false;
  generatedCount = 0;
  readonly billingMonth = signal('November 2026');
  selectedBill: RentBill | null = null;
  readonly searchQuery = signal('');
  readonly roomFilter = signal('All');
  readonly currentPage = signal(1);
  readonly pageSize = 10;
  readonly isEbModalOpen = signal(false);
  readonly ebPropertyId = signal('property-1');
  readonly ebRoomNumber = signal('');
  readonly ebAmount = signal<number | null>(null);
  readonly ebError = signal('');

  readonly monthBills = computed(() => this.state.bills().filter((bill) => bill.month === this.billingMonth()));
  readonly filteredBills = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    return this.monthBills()
      .filter((bill) => this.roomFilter() === 'All' || this.roomFilterKey(bill) === this.roomFilter())
      .filter((bill) => {
        const tenant = this.state.tenants().find((item) => item.id === bill.tenantId);
        const room = this.roomNumber(bill);
        return !query || [bill.tenantName, bill.propertyName, room, tenant?.email ?? '', tenant?.phone ?? '']
          .some((value) => value.toLowerCase().includes(query));
      })
      .sort((first, second) => {
        const firstRank = first.status === 'Overdue' ? 0 : first.status === 'Pending' ? 1 : 2;
        const secondRank = second.status === 'Overdue' ? 0 : second.status === 'Pending' ? 1 : 2;
        return firstRank - secondRank || first.tenantName.localeCompare(second.tenantName);
      });
  });
  readonly pageBills = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredBills().slice(start, start + this.pageSize);
  });
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filteredBills().length / this.pageSize)));
  readonly rentRecordedForMonth = computed(() => this.monthBills().reduce((total, bill) => total + this.baseRent(bill), 0));
  readonly totalBilledForMonth = computed(() => this.monthBills().reduce((total, bill) => total + this.totalAmount(bill), 0));
  readonly pendingDuesForMonth = computed(() => this.monthBills().filter((bill) => bill.status !== 'Paid').reduce((total, bill) => total + this.totalAmount(bill), 0));
  readonly currentMonthEbEntries = computed(() => this.state.roomElectricityEntries().filter((entry) => entry.month === this.billingMonth()));
  readonly availableRooms = computed(() => this.state.rooms().filter((room) => room.propertyId === this.ebPropertyId()));
  readonly ebEntryOccupants = computed(() => this.state.tenants().filter((tenant) =>
    tenant.propertyId === this.ebPropertyId() &&
    tenant.roomNumber === this.ebRoomNumber() &&
    tenant.status === 'Active' &&
    this.hasSeparateEb(tenant)));
  readonly invoiceRoomOptions = computed(() => {
    const options = this.monthBills().map((bill) => ({
      key: this.roomFilterKey(bill),
      label: `${bill.propertyName} · Room ${this.roomNumber(bill)}`
    }));
    return Array.from(new Map(options.map((option) => [option.key, option])).values());
  });

  generateBills(): void {
    this.generatedCount = this.state.generateBills(this.billingMonth());
    this.billsGenerated = true;
  }

  setBillingMonth(month: string): void {
    this.billingMonth.set(month);
    this.currentPage.set(1);
    this.roomFilter.set('All');
  }

  setSearch(value: string): void {
    this.searchQuery.set(value);
    this.currentPage.set(1);
  }

  setRoomFilter(value: string): void {
    this.roomFilter.set(value);
    this.currentPage.set(1);
  }

  previousPage(): void {
    this.currentPage.update((page) => Math.max(1, page - 1));
  }

  nextPage(): void {
    this.currentPage.update((page) => Math.min(this.totalPages(), page + 1));
  }

  pageRangeEnd(): number {
    return Math.min(this.currentPage() * this.pageSize, this.filteredBills().length);
  }

  roomNumber(bill: RentBill): string {
    return bill.roomNumber ?? this.state.tenants().find((tenant) => tenant.id === bill.tenantId)?.roomNumber ?? '—';
  }

  roomFilterKey(bill: RentBill): string {
    const propertyId = bill.propertyId ?? this.state.tenants().find((tenant) => tenant.id === bill.tenantId)?.propertyId ?? bill.propertyName;
    return `${propertyId}|${this.roomNumber(bill)}`;
  }

  roomsForProperty(propertyId: string): Room[] {
    return this.state.rooms().filter((room) => room.propertyId === propertyId)
      .sort((first, second) => first.number.localeCompare(second.number, undefined, { numeric: true }));
  }

  openEbModal(): void {
    this.ebError.set('');
    this.ebPropertyId.set(this.state.properties()[0]?.id ?? '');
    this.ebRoomNumber.set('');
    this.ebAmount.set(null);
    this.isEbModalOpen.set(true);
  }

  changeEbProperty(propertyId: string): void {
    this.ebPropertyId.set(propertyId);
    this.ebRoomNumber.set('');
  }

  saveRoomEb(): void {
    const amount = Number(this.ebAmount());
    if (!this.ebPropertyId() || !this.ebRoomNumber() || this.ebAmount() === null || !Number.isFinite(amount) || amount < 0) {
      this.ebError.set('Select a property and room, then enter a valid monthly electricity amount.');
      return;
    }
    try {
      this.state.recordRoomElectricityBill(this.billingMonth(), this.ebPropertyId(), this.ebRoomNumber(), amount);
      this.isEbModalOpen.set(false);
    } catch (error) {
      this.ebError.set(error instanceof Error ? error.message : 'Unable to save the room electricity entry.');
    }
  }

  roomElectricityAmount(bill: RentBill): number | undefined {
    const propertyId = bill.propertyId ?? this.state.tenants().find((tenant) => tenant.id === bill.tenantId)?.propertyId;
    return this.state.roomElectricityEntries().find((entry) =>
      entry.month === this.billingMonth() && entry.propertyId === propertyId && entry.roomNumber === this.roomNumber(bill))?.totalAmount;
  }

  showGst(bill: RentBill): boolean {
    return this.state.features().enableGst && (bill.gstRate === undefined || bill.gstRate > 0);
  }

  openInvoice(bill: RentBill): void {
    this.selectedBill = bill;
  }

  closeInvoice(): void {
    this.selectedBill = null;
  }

  baseRent(bill: RentBill): number {
    return bill.baseRent ?? bill.amount;
  }

  electricity(bill: RentBill): number {
    return bill.electricity ?? 0;
  }

  gstAmount(bill: RentBill): number {
    return bill.gstAmount ?? 0;
  }

  gstLabel(bill: RentBill): string {
    if (bill.gstRate === undefined) return 'Not itemized';
    if (bill.gstRate === 0) return 'GST disabled';
    return bill.gstIncluded ? `Included${bill.gstRate ? ` · ${bill.gstRate}%` : ''}` : `Additional${bill.gstRate ? ` · ${bill.gstRate}%` : ''}`;
  }

  electricityLabel(bill: RentBill): string {
    if (bill.electricity === undefined && bill.baseRent === undefined) return 'Not itemized';
    return bill.ebIncluded ? 'Included' : `₹${this.electricity(bill).toLocaleString('en-IN')}`;
  }

  hasSeparateEb(tenant: Tenant): boolean {
    const bed = this.state.beds().find((item) =>
      item.propertyId === tenant.propertyId &&
      item.roomNumber === tenant.roomNumber &&
      item.label === tenant.bedLabel);
    const room = this.state.rooms().find((item) =>
      item.propertyId === tenant.propertyId && item.number === tenant.roomNumber);
    return !(bed?.ebIncluded ?? room?.ebIncluded ?? this.state.features().ebIncluded);
  }

  totalAmount(bill: RentBill): number {
    return bill.totalAmount ?? bill.amount;
  }

  recordExpense(): void {
    if (this.expenseForm.invalid) {
      this.expenseForm.markAllAsTouched();
      return;
    }
    const value = this.expenseForm.getRawValue();
    this.state.addExpense({ id: `expense-${Date.now()}`, propertyName: value.propertyName, category: value.category, description: value.description, amount: value.amount, date: new Date().toISOString().slice(0, 10), status: 'Recorded' });
    this.expenseForm.reset({ category: 'Electricity', description: '', amount: 0, propertyName: 'Nestoria Koramangala' });
  }

  downloadStatement(): void {
    window.print();
  }

  pendingBillCount(): number {
    return this.monthBills().filter((bill) => bill.status !== 'Paid').length;
  }

  billStatusClasses(status: string): string {
    return status === 'Paid' ? 'text-emerald-600 bg-emerald-50' : status === 'Pending' ? 'text-amber-600 bg-amber-50' : 'text-rose-600 bg-rose-50';
  }
}
