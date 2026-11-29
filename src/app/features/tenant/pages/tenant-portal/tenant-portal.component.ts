import { DatePipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { PgMockStateService } from '../../../../core/pg-mock-state.service';
import { GatePass, KycDocument, MaintenanceTicket, RentBill } from '../../../../core/models/pg.models';
import { PortalNavigationItem, PortalShellComponent } from '../../../../shared/components/portal-shell/portal-shell.component';

type TenantSection = 'overview' | 'profile' | 'payments' | 'maintenance' | 'mess' | 'gate' | 'rules';

@Component({
  selector: 'app-tenant-portal',
  standalone: true,
  imports: [DatePipe, FormsModule, PortalShellComponent],
  templateUrl: './tenant-portal.component.html'
})
export class TenantPortalComponent {
  readonly state = inject(PgMockStateService);
  readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly section = signal<TenantSection>('overview');
  readonly notice = signal('');
  readonly selectedMonth = signal('');
  readonly invoiceOpen = signal(false);

  readonly currentTenant = computed(() => {
    const email = this.auth.session()?.email.trim().toLowerCase();
    return email ? this.state.tenants().find((tenant) => tenant.email.trim().toLowerCase() === email) : undefined;
  });
  readonly tenantFirstName = computed(() => this.currentTenant()?.name.split(' ')[0] ?? 'there');
  readonly currentProperty = computed(() => this.state.properties().find((property) => property.id === this.currentTenant()?.propertyId));
  readonly currentRoom = computed(() => this.state.rooms().find((room) => room.propertyId === this.currentTenant()?.propertyId && room.number === this.currentTenant()?.roomNumber));
  readonly currentBed = computed(() => this.state.beds().find((bed) =>
    bed.propertyId === this.currentTenant()?.propertyId &&
    bed.roomNumber === this.currentTenant()?.roomNumber &&
    bed.label === this.currentTenant()?.bedLabel));
  readonly ebIncluded = computed(() => {
    const bed = this.currentBed();
    if (bed?.ebIncluded !== undefined) return bed.ebIncluded;
    const room = this.currentRoom();
    if (room?.ebIncluded !== undefined) return room.ebIncluded;
    return this.state.bedEbIncluded(bed?.id ?? '');
  });
  readonly selectedFoodPackage = computed(() => {
    const packageId = this.currentProperty()?.foodPackageId;
    return this.state.foodPackages().find((foodPackage) => foodPackage.id === packageId);
  });
  readonly tenantBills = computed(() => {
    const tenantId = this.currentTenant()?.id;
    if (!tenantId) return [];
    return this.state.bills()
      .filter((bill) => bill.tenantId === tenantId)
      .sort((first, second) => this.monthTimestamp(second.month) - this.monthTimestamp(first.month));
  });
  readonly unpaidBillCount = computed(() => this.tenantBills().filter((bill) => bill.status !== 'Paid').length);
  readonly selectedBill = computed(() =>
    this.tenantBills().find((bill) => bill.month === this.selectedMonth()) ?? this.tenantBills()[0]);
  readonly nextBill = computed(() => this.tenantBills().find((bill) => bill.status !== 'Paid'));
  readonly personalTickets = computed(() => {
    const tenant = this.currentTenant();
    if (!tenant) return [];
    return this.state.tickets()
      .filter((ticket) => ticket.tenantId === tenant.id || (!ticket.tenantId && ticket.raisedBy === tenant.name && ticket.propertyName === tenant.propertyName))
      .sort((first, second) => this.createdTimestamp(second.createdAt) - this.createdTimestamp(first.createdAt));
  });
  readonly openTicketCount = computed(() => this.personalTickets().filter((ticket) => ticket.status !== 'Resolved' && ticket.status !== 'Closed').length);
  readonly personalPasses = computed(() => {
    const tenant = this.currentTenant();
    if (!tenant) return [];
    return this.state.gatePasses()
      .filter((pass) => pass.tenantName === tenant.name && pass.propertyName === tenant.propertyName)
      .sort((first, second) => this.passTimestamp(second) - this.passTimestamp(first));
  });
  readonly navigation = computed<PortalNavigationItem[]>(() => {
    const items: PortalNavigationItem[] = [
      { label: 'My home', route: '/tenant' },
      { label: 'Profile & eKYC', route: '/tenant', queryParams: { section: 'profile' } },
      { label: 'Payments & invoices', route: '/tenant', queryParams: { section: 'payments' } },
      { label: 'Maintenance', route: '/tenant', queryParams: { section: 'maintenance' } }
    ];
    if (this.state.features().enableMess) items.push({ label: 'Mess & meals', route: '/tenant', queryParams: { section: 'mess' } });
    if (this.state.features().enableGatePass) items.push({ label: 'Gate passes', route: '/tenant', queryParams: { section: 'gate' } });
    items.push({ label: 'Rules & notices', route: '/tenant', queryParams: { section: 'rules' } });
    return items;
  });
  readonly pageTitle = computed(() => ({
    overview: 'Your stay, sorted.',
    profile: 'Profile & eKYC',
    payments: 'Payments & invoices',
    maintenance: 'Maintenance requests',
    mess: 'Meals & menu',
    gate: 'Gate passes',
    rules: 'Rules & notices'
  }[this.section()]));

  readonly requestTitle = signal('');
  readonly requestCategory = signal<MaintenanceTicket['category']>('Plumbing');
  readonly requestPriority = signal<MaintenanceTicket['priority']>('Medium');
  readonly requestDescription = signal('');
  readonly passType = signal<GatePass['type']>('Overnight');
  readonly passDate = signal('');
  readonly passTime = signal('');
  readonly returnDate = signal('');
  readonly returnTime = signal('');
  readonly passReason = signal('');

  readonly kycType = signal('Aadhaar');
  readonly kycNumber = signal('');
  readonly kycFileName = signal('');

  constructor() {
    const firstBill = this.tenantBills()[0];
    if (firstBill) this.selectedMonth.set(firstBill.month);
    const existingDocument = this.currentTenant()?.kycDocument;
    if (existingDocument) {
      this.kycType.set(existingDocument.type);
      this.kycNumber.set(existingDocument.number);
      this.kycFileName.set(existingDocument.fileName);
    }

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const requested = params.get('section') as TenantSection | null;
      this.section.set(requested && this.isSectionEnabled(requested) ? requested : 'overview');
    });
  }

  isSectionEnabled(section: TenantSection): boolean {
    if (section === 'mess') return this.state.features().enableMess;
    if (section === 'gate') return this.state.features().enableGatePass;
    return true;
  }

  openSection(section: TenantSection): void {
    if (!this.isSectionEnabled(section)) {
      this.notice.set('This workspace module is currently disabled by Admin.');
      return;
    }
    this.section.set(section);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { section: section === 'overview' ? null : section },
      queryParamsHandling: 'merge'
    });
  }

  submitMaintenance(): void {
    const tenant = this.currentTenant();
    const property = this.currentProperty();
    const title = this.requestTitle().trim();
    if (!tenant || !property || !title) return;
    this.state.createMaintenanceTicket({
      title,
      category: this.requestCategory(),
      propertyName: tenant.propertyName,
      roomNumber: tenant.roomNumber,
      raisedBy: tenant.name,
      assignedTo: 'Unassigned',
      priority: this.requestPriority(),
      status: 'Open',
      description: this.requestDescription().trim(),
      tenantId: tenant.id
    });
    this.requestTitle.set('');
    this.requestDescription.set('');
    this.notice.set('Your request has been sent to the property team.');
  }

  submitPass(): void {
    const tenant = this.currentTenant();
    if (!tenant || !this.passDate() || !this.passTime() || !this.passReason().trim()) return;
    this.state.createGatePass({
      tenantName: tenant.name,
      propertyName: tenant.propertyName,
      type: this.passType(),
      requestedDate: this.passDate(),
      requestedTime: this.passTime(),
      returnDate: this.returnDate() || undefined,
      returnTime: this.returnTime() || undefined,
      reason: this.passReason().trim()
    });
    this.passDate.set('');
    this.passTime.set('');
    this.returnDate.set('');
    this.returnTime.set('');
    this.passReason.set('');
    this.notice.set('Your gate pass request is waiting for manager approval.');
  }

  handleKycFileChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.kycFileName.set(file.name);
  }

  submitKyc(): void {
    const tenant = this.currentTenant();
    if (!tenant || !this.kycNumber().trim() || !this.kycFileName().trim()) {
      this.notice.set('Add your document number and select a file before submitting eKYC.');
      return;
    }
    const document: KycDocument = {
      type: this.kycType(),
      number: this.kycNumber().trim(),
      fileName: this.kycFileName(),
      status: 'Pending'
    };
    this.state.updateTenantKycDocument(tenant.id, document);
    this.notice.set('Your document details are saved and waiting for property verification.');
  }

  openInvoice(bill: RentBill): void {
    this.selectedMonth.set(bill.month);
    this.invoiceOpen.set(true);
  }

  closeInvoice(): void {
    this.invoiceOpen.set(false);
  }

  billBaseRent(bill: RentBill): number {
    return bill.baseRent ?? this.currentTenant()?.monthlyRent ?? bill.amount;
  }

  billEbIncluded(bill: RentBill): boolean {
    return bill.ebIncluded ?? this.ebIncluded();
  }

  billElectricity(bill: RentBill): number {
    if (this.billEbIncluded(bill)) return 0;
    return bill.electricity ?? this.state.monthlyBills.find((item) => item.month === bill.month)?.electricity ?? 0;
  }

  billGstRate(bill: RentBill): number {
    return bill.gstRate ?? (this.state.features().enableGst ? 5 : 0);
  }

  billGstIncluded(bill: RentBill): boolean {
    return bill.gstIncluded ?? (this.state.features().enableGst && this.state.features().gstIncluded);
  }

  billGstAmount(bill: RentBill): number {
    if (!this.state.features().enableGst && bill.gstRate === undefined) return 0;
    if (bill.gstAmount !== undefined) return bill.gstAmount;
    const rate = this.billGstRate(bill);
    if (!rate) return 0;
    const taxableTotal = this.billBaseRent(bill) + this.billElectricity(bill);
    return this.billGstIncluded(bill)
      ? Math.round(taxableTotal * rate / (100 + rate))
      : Math.round(taxableTotal * rate / 100);
  }

  billTotal(bill: RentBill): number {
    return bill.totalAmount ?? bill.amount;
  }

  billGstLabel(bill: RentBill): string {
    if (bill.gstRate === 0 || (!this.state.features().enableGst && bill.gstRate === undefined)) return 'GST disabled';
    const rate = this.billGstRate(bill);
    return this.billGstIncluded(bill) ? `Included · ${rate}%` : `Additional · ${rate}%`;
  }

  billElectricityLabel(bill: RentBill): string {
    return this.billEbIncluded(bill) ? 'Included in rent' : `Separate · ₹${this.billElectricity(bill).toLocaleString('en-IN')}`;
  }

  paymentStatusClasses(status: RentBill['status']): string {
    if (status === 'Paid') return 'rounded-full px-3 py-1 text-xs font-bold bg-emerald-50 text-emerald-700';
    if (status === 'Overdue') return 'rounded-full px-3 py-1 text-xs font-bold bg-rose-50 text-rose-700';
    return 'rounded-full px-3 py-1 text-xs font-bold bg-amber-50 text-amber-700';
  }

  paymentStatusLabel(status: RentBill['status']): string {
    return status === 'Pending' ? 'Unpaid' : status;
  }

  downloadInvoice(): void {
    const bill = this.selectedBill();
    const tenant = this.currentTenant();
    if (!bill || !tenant) return;
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Invoice ${this.escapeHtml(bill.month)}</title><style>body{font-family:Arial,sans-serif;background:#f8fafc;color:#0f172a;margin:0;padding:40px}.invoice{max-width:680px;margin:auto;background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:36px}.muted{color:#64748b}.row{display:flex;justify-content:space-between;padding:14px 0;border-bottom:1px solid #e2e8f0}.total{font-size:20px;font-weight:bold}.badge{display:inline-block;padding:6px 12px;border-radius:20px;background:#eef2ff;color:#4338ca}</style></head><body><main class="invoice"><p class="muted">NESTORIA LIVING · RENT INVOICE</p><h1>${this.escapeHtml(bill.month)}</h1><p>${this.escapeHtml(tenant.name)} · ${this.escapeHtml(tenant.propertyName)} · Room ${this.escapeHtml(tenant.roomNumber)}</p><p class="badge">${this.escapeHtml(this.paymentStatusLabel(bill.status))}</p><div class="row"><span>Base rent</span><strong>₹${this.billBaseRent(bill).toLocaleString('en-IN')}</strong></div><div class="row"><span>Electricity · ${this.escapeHtml(this.billEbIncluded(bill) ? 'Included' : 'Separate')}</span><strong>${this.billEbIncluded(bill) ? 'Included' : `₹${this.billElectricity(bill).toLocaleString('en-IN')}`}</strong></div><div class="row"><span>GST · ${this.escapeHtml(this.billGstLabel(bill))}</span><strong>₹${this.billGstAmount(bill).toLocaleString('en-IN')}</strong></div><div class="row total"><span>Total</span><strong>₹${this.billTotal(bill).toLocaleString('en-IN')}</strong></div><p class="muted">Due ${this.escapeHtml(bill.dueDate)} · ${this.escapeHtml(bill.transactionRef || 'Payment reference pending')}</p></main></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `invoice-${bill.month.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  private monthTimestamp(month: string): number {
    return Date.parse(`1 ${month}`);
  }

  private createdTimestamp(createdAt: string): number {
    const timestamp = Date.parse(createdAt);
    return Number.isNaN(timestamp) ? 0 : timestamp;
  }

  private passTimestamp(pass: GatePass): number {
    const created = pass.createdAt ? Date.parse(pass.createdAt) : Number.NaN;
    return Number.isNaN(created) ? Date.parse(pass.requestedDate) || 0 : created;
  }

  private escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[character] ?? character);
  }
}
