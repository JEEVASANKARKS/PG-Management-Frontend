import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { PgMockStateService, PortalRole } from '../../../../core/pg-mock-state.service';
import { Bed, GatePass, MaintenanceTicket, Property, Room, Tenant } from '../../../../core/models/pg.models';
import { PortalNavigationItem, PortalShellComponent } from '../../../../shared/components/portal-shell/portal-shell.component';

type ManagerSection = 'overview' | 'rooms' | 'tenants' | 'self' | 'maintenance' | 'mess' | 'gate' | 'assets' | 'rules';
type SpaceDialog = 'floor' | 'room' | 'bed' | 'new-room' | 'new-bed' | null;

@Component({
  selector: 'app-manager-portal',
  standalone: true,
  imports: [DatePipe, FormsModule, PortalShellComponent],
  templateUrl: './manager-portal.component.html'
})
export class ManagerPortalComponent {
  readonly state = inject(PgMockStateService);
  readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly section = signal<ManagerSection>('overview');
  readonly notice = signal('');
  readonly selectedPropertyId = signal('');
  readonly email = this.auth.session()?.email ?? '';
  readonly assignedProperties = computed(() => this.state.managerPropertiesFor(this.email));
  readonly activeProperty = computed(() => this.assignedProperties().find((property) => property.id === this.selectedPropertyId()));
  readonly managerProfile = computed(() => this.state.managerProfileFor(this.email));
  readonly residentProperty = computed(() => this.state.properties().find((property) => property.id === this.managerProfile()?.propertyId));
  readonly navigation = computed<PortalNavigationItem[]>(() => {
    const items: PortalNavigationItem[] = [
      { label: 'Overview', route: '/manager' },
      { label: 'Rooms & beds', route: '/manager', queryParams: { section: 'rooms' } },
      { label: 'Tenants & eKYC', route: '/manager', queryParams: { section: 'tenants' } },
      { label: 'My stay & eKYC', route: '/manager', queryParams: { section: 'self' } },
      { label: 'Maintenance', route: '/manager', queryParams: { section: 'maintenance' } }
    ];
    if (this.state.features().enableMess) items.push({ label: 'Mess & menu', route: '/manager', queryParams: { section: 'mess' } });
    if (this.state.features().enableGatePass) items.push({ label: 'Gate passes', route: '/manager', queryParams: { section: 'gate' } });
    if (this.state.features().enableAssets) items.push({ label: 'Assets', route: '/manager', queryParams: { section: 'assets' } });
    items.push({ label: 'Rules & notices', route: '/manager', queryParams: { section: 'rules' } });
    return items;
  });

  readonly scopedRooms = computed(() => this.state.rooms().filter((room) => room.propertyId === this.activeProperty()?.id));
  readonly scopedBeds = computed(() => this.state.beds().filter((bed) => bed.propertyId === this.activeProperty()?.id));
  readonly scopedTenants = computed(() => this.state.tenants().filter((tenant) => tenant.propertyId === this.activeProperty()?.id));
  readonly activeTenants = computed(() => this.scopedTenants().filter((tenant) => tenant.status === 'Active'));
  readonly assignableTenants = computed(() => this.activeTenants().filter((tenant) => {
    if (tenant.kycStatus !== 'Verified') return false;
    const assignedBed = this.scopedBeds().find((bed) =>
      bed.status === 'Occupied' && bed.tenantName === tenant.name);
    return !assignedBed || assignedBed.id === this.selectedBed()?.id;
  }));
  readonly filteredScopedTenants = computed(() => {
    const query = this.tenantSearch().trim().toLowerCase();
    return this.scopedTenants().filter((tenant) =>
      !query || [
        tenant.name,
        tenant.email,
        tenant.phone,
        tenant.roomNumber,
        tenant.bedLabel,
        tenant.status,
        tenant.kycStatus
      ].some((value) => value.toLowerCase().includes(query)));
  });
  readonly scopedTickets = computed(() => this.state.tickets().filter((ticket) => ticket.propertyName === this.activeProperty()?.name));
  readonly scopedPasses = computed(() => this.state.gatePasses().filter((pass) => pass.propertyName === this.activeProperty()?.name));
  readonly scopedAssets = computed(() => this.state.assets().filter((asset) => asset.propertyName === this.activeProperty()?.name));
  readonly scopedProposals = computed(() => this.state.spaceProposals().filter((proposal) => proposal.propertyId === this.activeProperty()?.id));
  readonly pendingProposals = computed(() => this.scopedProposals().filter((proposal) => proposal.status === 'Waiting for Approval'));
  readonly floors = computed(() => {
    const total = this.activeProperty()?.floors ?? 0;
    return Array.from({ length: total }, (_, index) => index + 1);
  });
  readonly selectedFoodPackage = computed(() => {
    const packageId = this.activeProperty()?.foodPackageId;
    return this.state.foodPackages().find((item) => item.id === packageId);
  });
  readonly pendingSelfBedProposal = computed(() => this.state.spaceProposals().find((proposal) =>
    proposal.managerEmail === this.email &&
    proposal.status === 'Waiting for Approval' &&
    proposal.payload.kind === 'edit-bed' &&
    proposal.payload.managerEmail === this.email));
  readonly availableSelfBeds = computed(() => {
    const pendingBedId = this.pendingSelfBedProposal()?.payload;
    const reservedId = pendingBedId?.kind === 'edit-bed' ? pendingBedId.bedId : undefined;
    return this.state.beds().filter((bed) => bed.propertyId === this.managerProfile()?.propertyId && bed.status === 'Available' && bed.id !== reservedId);
  });
  readonly filteredPasses = computed(() => {
    const filter = this.passFilter();
    return this.scopedPasses().filter((pass) => filter === 'All' || pass.status === filter);
  });
  readonly scopedOpenTickets = computed(() => this.scopedTickets().filter((ticket) => ticket.status === 'Open' || ticket.status === 'In Progress'));
  readonly occupiedBedCount = computed(() => this.scopedBeds().filter((bed) => bed.status === 'Occupied').length);
  readonly availableBedCount = computed(() => this.scopedBeds().filter((bed) => bed.status === 'Available').length);
  readonly pendingPassCount = computed(() => this.scopedPasses().filter((pass) => pass.status === 'Pending').length);
  readonly escalatedPassCount = computed(() => this.scopedPasses().filter((pass) => pass.status === 'Pending' && pass.escalated).length);
  readonly pendingKycCount = computed(() => this.activeTenants().filter((tenant) => tenant.kycStatus === 'Pending').length);
  readonly navigationTitle = computed(() => ({
    overview: 'Property overview',
    rooms: 'Rooms & beds',
    tenants: 'Tenants & eKYC',
    self: 'My stay & eKYC',
    maintenance: 'Maintenance desk',
    mess: 'Mess & menu',
    gate: 'Gate pass approvals',
    assets: 'Property assets',
    rules: 'Rules & notices'
  }[this.section()]));

  readonly passFilter = signal<GatePass['status'] | 'All'>('Pending');
  readonly selectedPass = signal<GatePass | null>(null);
  readonly passAction = signal<GatePass['status']>('Approved');
  readonly passVerified = signal(false);

  readonly spaceDialog = signal<SpaceDialog>(null);
  readonly selectedRoom = signal<Room | null>(null);
  readonly selectedBed = signal<Bed | null>(null);
  readonly selectedTenant = signal<Tenant | null>(null);
  readonly roomRent = signal(0);
  readonly roomCapacityValue = signal(1);
  readonly roomType = signal<Room['type']>('Double');
  readonly roomPackageName = signal('');
  readonly roomEbIncluded = signal(false);
  readonly roomFloor = signal(1);
  readonly bedStatus = signal<Bed['status']>('Available');
  readonly bedLabel = signal('');
  readonly bedRent = signal(0);
  readonly bedEbIncluded = signal(false);
  readonly bedTenantSearch = signal('');
  readonly bedTenantId = signal('');
  readonly tenantSearch = signal('');
  readonly reviewKycType = signal('Aadhaar');
  readonly reviewKycNumber = signal('');
  readonly reviewKycFileName = signal('');
  readonly newRoomNumber = signal('');
  readonly newRoomFloor = signal(1);
  readonly newRoomType = signal<Room['type']>('Double');
  readonly newRoomRent = signal(13500);
  readonly newRoomCapacity = signal(2);
  readonly newRoomEbIncluded = signal(false);
  readonly newBedLabel = signal('');
  readonly newBedRent = signal(13500);

  readonly ruleTitle = signal('');
  readonly ruleDescription = signal('');

  readonly showTicketModal = signal(false);
  readonly ticketTitle = signal('');
  readonly ticketCategory = signal<MaintenanceTicket['category']>('Plumbing');
  readonly ticketPriority = signal<MaintenanceTicket['priority']>('Medium');
  readonly ticketRoomNumber = signal('');
  readonly ticketDescription = signal('');

  readonly showGateModal = signal(false);
  readonly gateTenantId = signal('');
  readonly gateType = signal<GatePass['type']>('Overnight');
  readonly gateDate = signal('');
  readonly gateTime = signal('');
  readonly gateReturnDate = signal('');
  readonly gateReturnTime = signal('');
  readonly gateReason = signal('');
  readonly gateCreateVerified = signal(false);

  readonly kycType = signal('Aadhaar');
  readonly kycNumber = signal('');
  readonly kycFileName = signal('');

  constructor() {
    this.selectedPropertyId.set(this.assignedProperties()[0]?.id ?? '');
    effect(() => {
      if (!this.state.features().enableManagers) void this.router.navigateByUrl('/tenant');
    });
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const requested = params.get('section') as ManagerSection | null;
      this.section.set(requested && this.isSectionEnabled(requested) ? requested : 'overview');
    });
  }

  openSection(section: ManagerSection): void {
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

  isSectionEnabled(section: ManagerSection): boolean {
    if (section === 'mess') return this.state.features().enableMess;
    if (section === 'gate') return this.state.features().enableGatePass;
    if (section === 'assets') return this.state.features().enableAssets;
    return true;
  }

  setProperty(propertyId: string): void {
    this.selectedPropertyId.set(propertyId);
    this.notice.set('');
  }

  roomsForFloor(floor: number): Room[] {
    return this.scopedRooms().filter((room) => room.floor === floor);
  }

  bedsForRoom(room: Room): Bed[] {
    return this.scopedBeds().filter((bed) => bed.roomNumber === room.number)
      .sort((first, second) => first.label.localeCompare(second.label, undefined, { numeric: true }));
  }

  roomCapacity(room: Room): number {
    return this.bedsForRoom(room).length;
  }

  roomIncome(room: Room): number {
    return this.bedsForRoom(room).reduce((total, bed) => total + (bed.monthlyRent ?? room.rent), 0);
  }

  isBedLocked(bed: Bed): boolean {
    const roomId = this.scopedRooms().find((room) => room.number === bed.roomNumber)?.id;
    for (const proposal of this.pendingProposals()) {
      const payload = proposal.payload;
      if (payload.kind === 'edit-bed' && payload.bedId === bed.id) return true;
      if (payload.kind === 'edit-room' && payload.roomId === roomId) return true;
    }
    return false;
  }

  roomHasPendingChange(room: Room): boolean {
    for (const proposal of this.pendingProposals()) {
      const payload = proposal.payload;
      if (payload.kind === 'edit-room' && payload.roomId === room.id) return true;
      if (payload.kind === 'edit-bed' && this.scopedBeds().find((bed) => bed.id === payload.bedId)?.roomNumber === room.number) return true;
    }
    return false;
  }

  bedClass(status: Bed['status']): string {
    if (status === 'Occupied') return 'bg-indigo-50 text-indigo-700';
    if (status === 'Notice') return 'bg-rose-50 text-rose-700';
    if (status === 'Maintenance') return 'bg-amber-50 text-amber-700';
    if (status === 'Reserved') return 'bg-sky-50 text-sky-700';
    return 'bg-emerald-50 text-emerald-700';
  }

  openFloorRequest(): void {
    this.spaceDialog.set('floor');
  }

  openRoomEditor(room: Room): void {
    if (this.roomHasPendingChange(room)) {
      this.notice.set('This room is Awaiting Admin Approval. Bed changes and assignments are locked until review.');
      return;
    }
    this.selectedRoom.set(room);
    this.roomRent.set(room.rent);
    this.roomCapacityValue.set(room.totalBeds);
    this.roomType.set(room.type);
    this.roomPackageName.set(room.packageName ?? 'Package 1 · Rent + EB separate');
    this.roomEbIncluded.set(room.ebIncluded ?? false);
    this.roomFloor.set(room.floor);
    this.spaceDialog.set('room');
  }

  openBedEditor(bed: Bed): void {
    if (this.isBedLocked(bed)) {
      this.notice.set('Awaiting Admin Approval: this bed cannot be assigned or changed until the pending request is reviewed.');
      return;
    }
    this.selectedBed.set(bed);
    this.bedStatus.set(bed.status);
    this.bedLabel.set(bed.label);
    this.bedRent.set(bed.monthlyRent ?? this.scopedRooms().find((room) => room.number === bed.roomNumber)?.rent ?? 0);
    this.bedEbIncluded.set(bed.ebIncluded ?? false);
    this.bedTenantSearch.set(bed.tenantName ?? '');
    const tenant = this.assignableTenants().find((item) => item.name === bed.tenantName);
    this.bedTenantId.set(tenant?.id ?? '');
    this.spaceDialog.set('bed');
  }

  tenantSearchOptions() {
    const query = this.bedTenantSearch().trim().toLowerCase();
    return this.assignableTenants().filter((tenant) => !query || tenant.name.toLowerCase().includes(query) || tenant.email.toLowerCase().includes(query));
  }

  chooseBedTenant(name: string): void {
    this.bedTenantSearch.set(name);
    this.bedTenantId.set(this.assignableTenants().find((tenant) => tenant.name === name)?.id ?? '');
  }

  assignTenantToActiveBed(): void {
    const bed = this.selectedBed();
    const property = this.activeProperty();
    const tenantId = this.bedTenantId();
    if (!bed || !property || !tenantId || bed.status !== 'Available' || this.isBedLocked(bed)) {
      this.notice.set('Choose a verified resident and an approved, available bed before assigning.');
      return;
    }
    if (!this.state.assignTenantToBed(property.id, bed.id, tenantId)) {
      this.notice.set('Assignment was not applied. The bed or resident may no longer be available.');
      return;
    }
    this.closeSpaceDialog();
    this.notice.set('Resident assigned to the approved bed.');
  }

  openTenantReview(tenant: Tenant): void {
    this.selectedTenant.set(tenant);
    this.reviewKycType.set(tenant.kycDocument?.type ?? 'Aadhaar');
    this.reviewKycNumber.set(tenant.kycDocument?.number ?? '');
    this.reviewKycFileName.set(tenant.kycDocument?.fileName ?? '');
  }

  closeTenantReview(): void {
    this.selectedTenant.set(null);
  }

  handleTenantKycFileChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.reviewKycFileName.set(file.name);
  }

  submitTenantKycUpdate(): void {
    const tenant = this.selectedTenant();
    const number = this.reviewKycNumber().trim();
    const fileName = this.reviewKycFileName().trim();
    if (!tenant || !number || !fileName) {
      this.notice.set('Enter the document number and select a document before saving the eKYC update.');
      return;
    }
    this.state.updateTenantKycDocument(tenant.id, {
      type: this.reviewKycType(),
      number,
      fileName,
      status: 'Pending'
    });
    this.openTenantReview({ ...tenant, kycStatus: 'Pending', kycDocument: { type: this.reviewKycType(), number, fileName, status: 'Pending' } });
    this.notice.set('eKYC document update saved and marked pending verification.');
  }

  reviewTenantKyc(status: Tenant['kycStatus']): void {
    const tenant = this.selectedTenant();
    if (!tenant) return;
    this.state.updateTenantKycStatus(tenant.id, status);
    this.openTenantReview({ ...tenant, kycStatus: status, kycDocument: tenant.kycDocument ? { ...tenant.kycDocument, status } : undefined });
    this.notice.set(`eKYC marked ${status.toLowerCase()}.`);
  }

  submitFloorProposal(): void {
    const property = this.activeProperty();
    if (!property) return;
    const nextFloor = property.floors + 1;
    if (this.pendingProposals().some((proposal) => proposal.payload.kind === 'add-floor' && proposal.payload.floor === nextFloor)) {
      this.notice.set(`Floor ${nextFloor} is already waiting for Admin approval.`);
      this.spaceDialog.set(null);
      return;
    }
    this.state.submitSpaceProposal({
      managerEmail: this.email,
      managerName: this.managerProfile()?.name ?? this.email,
      propertyId: property.id,
      propertyName: property.name,
      summary: `Add floor ${nextFloor}`,
      payload: { kind: 'add-floor', floor: nextFloor }
    });
    this.spaceDialog.set(null);
    this.notice.set(`Floor ${nextFloor} is waiting for Admin approval.`);
  }

  submitRoomProposal(): void {
    const property = this.activeProperty();
    const room = this.selectedRoom();
    const rent = Number(this.roomRent());
    const capacity = Number(this.roomCapacityValue());
    if (!property || !room || !Number.isFinite(rent) || rent <= 0 || !Number.isInteger(capacity) || capacity < 1 || capacity > 12) {
      this.notice.set('Enter a valid rent and bed capacity (1–12) before submitting.');
      return;
    }
    this.state.submitSpaceProposal({
      managerEmail: this.email,
      managerName: this.managerProfile()?.name ?? this.email,
      propertyId: property.id,
      propertyName: property.name,
      summary: `Update Room ${room.number} · ₹${rent.toLocaleString('en-IN')} / ${capacity} beds`,
      payload: {
        kind: 'edit-room',
        roomId: room.id,
        rent,
        totalBeds: capacity,
        type: this.roomType(),
        packageName: this.roomPackageName().trim(),
        ebIncluded: this.roomEbIncluded(),
        floor: this.roomFloor()
      }
    });
    this.spaceDialog.set(null);
    this.notice.set(`Room ${room.number} changes are waiting for Admin approval.`);
  }

  submitBedProposal(): void {
    const property = this.activeProperty();
    const bed = this.selectedBed();
    if (!property || !bed) return;
    if (this.isBedLocked(bed)) {
      this.notice.set('This bed already has a pending change. Wait for Admin review before submitting another.');
      return;
    }
    const label = this.bedLabel().trim();
    const rent = Number(this.bedRent());
    if (!label || !Number.isFinite(rent) || rent <= 0) {
      this.notice.set('Enter a unique bed label and valid monthly rent before submitting.');
      return;
    }
    const tenant = this.assignableTenants().find((item) => item.id === this.bedTenantId());
    if (this.bedStatus() === 'Occupied' && !tenant) {
      this.notice.set('Select a verified resident from the searchable list before assigning an occupied bed.');
      return;
    }
    if (tenant && tenant.propertyId !== property.id) {
      this.notice.set('Select a resident assigned to this property.');
      return;
    }
    const status = this.bedStatus();
    this.state.submitSpaceProposal({
      managerEmail: this.email,
      managerName: this.managerProfile()?.name ?? this.email,
      propertyId: property.id,
      propertyName: property.name,
      summary: `Update Room ${bed.roomNumber}, Bed ${label} · ${status}${tenant ? ` · ${tenant.name}` : ''}`,
      payload: {
        kind: 'edit-bed',
        bedId: bed.id,
        status,
        tenantId: status === 'Occupied' ? tenant?.id : null,
        tenantName: status === 'Reserved' ? 'Incoming tenant' : undefined,
        label,
        monthlyRent: rent,
        ebIncluded: this.bedEbIncluded()
      }
    });
    this.spaceDialog.set(null);
    this.notice.set(`Bed ${bed.label} is Pending Admin Approval. Assignment is locked until the request is approved.`);
  }

  openNewRoomRequest(): void {
    const property = this.activeProperty();
    if (!property) return;
    this.newRoomFloor.set(1);
    this.newRoomNumber.set('');
    this.newRoomType.set('Double');
    this.newRoomRent.set(13500);
    this.newRoomCapacity.set(2);
    this.newRoomEbIncluded.set(this.state.features().ebIncluded);
    this.spaceDialog.set('new-room');
  }

  submitNewRoomProposal(): void {
    const property = this.activeProperty();
    const number = this.newRoomNumber().trim();
    const floor = Number(this.newRoomFloor());
    const capacity = Number(this.newRoomCapacity());
    const rent = Number(this.newRoomRent());
    if (!property || !number || floor < 1 || floor > property.floors || !Number.isInteger(capacity) || capacity < 1 || capacity > 12 || !Number.isFinite(rent) || rent <= 0) {
      this.notice.set('Enter a unique room number, a configured floor, and valid rent and bed capacity.');
      return;
    }
    if (this.scopedRooms().some((room) => room.number.toLowerCase() === number.toLowerCase())) {
      this.notice.set(`Room ${number} already exists in this property.`);
      return;
    }
    if (this.pendingProposals().some((proposal) => proposal.payload.kind === 'add-room' && proposal.payload.room.number.toLowerCase() === number.toLowerCase())) {
      this.notice.set(`Room ${number} is already Pending Admin Approval.`);
      return;
    }
    const roomId = `manager-room-${Date.now()}`;
    const room: Room = {
      id: roomId,
      propertyId: property.id,
      propertyName: property.name,
      floor,
      number,
      type: this.newRoomType(),
      rent,
      totalBeds: capacity,
      occupiedBeds: 0,
      maintenanceBeds: 0,
      packageName: this.newRoomEbIncluded() ? 'Package 2 · Rent + EB included' : 'Package 1 · Rent + EB separate',
      ebIncluded: this.newRoomEbIncluded()
    };
    const beds: Bed[] = Array.from({ length: capacity }, (_, index) => ({
      id: `${roomId}-bed-${index + 1}`,
      propertyId: property.id,
      propertyName: property.name,
      roomNumber: number,
      label: String.fromCharCode(65 + index),
      status: 'Available',
      monthlyRent: rent,
      ebIncluded: this.newRoomEbIncluded(),
      packageName: room.packageName
    }));
    this.state.submitSpaceProposal({
      managerEmail: this.email,
      managerName: this.managerProfile()?.name ?? this.email,
      propertyId: property.id,
      propertyName: property.name,
      summary: `Add Room ${number} · Floor ${floor} · ${capacity} beds`,
      payload: { kind: 'add-room', room, beds }
    });
    this.spaceDialog.set(null);
    this.notice.set(`Room ${number} and its beds are Pending Admin Approval. They will be available after approval.`);
  }

  openNewBedRequest(room: Room): void {
    if (this.roomHasPendingChange(room)) {
      this.notice.set('This room is Awaiting Admin Approval. New beds cannot be added until the request is reviewed.');
      return;
    }
    this.selectedRoom.set(room);
    const existing = this.bedsForRoom(room);
    this.newBedLabel.set(String.fromCharCode(65 + existing.length));
    this.newBedRent.set(existing[0]?.monthlyRent ?? room.rent);
    this.spaceDialog.set('new-bed');
  }

  submitNewBedProposal(): void {
    const property = this.activeProperty();
    const room = this.selectedRoom();
    const label = this.newBedLabel().trim();
    const rent = Number(this.newBedRent());
    if (!property || !room || !label || !Number.isFinite(rent) || rent <= 0) {
      this.notice.set('Enter a unique bed label and valid monthly rent.');
      return;
    }
    if (this.bedsForRoom(room).some((bed) => bed.label.toLowerCase() === label.toLowerCase())) {
      this.notice.set(`Bed ${label} already exists in room ${room.number}.`);
      return;
    }
    if (this.pendingProposals().some((proposal) => proposal.payload.kind === 'add-bed' && proposal.payload.bed.roomNumber === room.number && proposal.payload.bed.label.toLowerCase() === label.toLowerCase())) {
      this.notice.set(`Bed ${label} in room ${room.number} is already Pending Admin Approval.`);
      return;
    }
    const bed: Bed = {
      id: `manager-bed-${Date.now()}`,
      propertyId: property.id,
      propertyName: property.name,
      roomNumber: room.number,
      label,
      status: 'Available',
      monthlyRent: rent,
      ebIncluded: room.ebIncluded ?? this.state.features().ebIncluded
    };
    this.state.submitSpaceProposal({
      managerEmail: this.email,
      managerName: this.managerProfile()?.name ?? this.email,
      propertyId: property.id,
      propertyName: property.name,
      summary: `Add Bed ${label} · Room ${room.number}`,
      payload: { kind: 'add-bed', bed }
    });
    this.spaceDialog.set(null);
    this.notice.set(`Bed ${label} is Pending Admin Approval and will not be assignable until approved.`);
  }

  updateTicket(ticket: MaintenanceTicket, status: MaintenanceTicket['status']): void {
    this.state.updateTicket(ticket.id, status);
  }

  submitMaintenanceTicket(): void {
    const property = this.activeProperty();
    const title = this.ticketTitle().trim();
    if (!property || !title || !this.ticketRoomNumber().trim()) return;
    this.state.createMaintenanceTicket({
      title,
      category: this.ticketCategory(),
      propertyName: property.name,
      roomNumber: this.ticketRoomNumber().trim(),
      raisedBy: this.managerProfile()?.name ?? this.email,
      assignedTo: 'Unassigned',
      priority: this.ticketPriority(),
      status: 'Open',
      description: this.ticketDescription().trim()
    });
    this.showTicketModal.set(false);
    this.ticketTitle.set('');
    this.ticketRoomNumber.set('');
    this.ticketDescription.set('');
    this.notice.set('Maintenance ticket logged for this property.');
  }

  openGatePassForm(): void {
    this.gateTenantId.set(this.activeTenants()[0]?.id ?? '');
    this.gateDate.set(new Date().toISOString().slice(0, 10));
    this.gateTime.set('');
    this.gateReturnDate.set('');
    this.gateReturnTime.set('');
    this.gateReason.set('');
    this.gateCreateVerified.set(false);
    this.showGateModal.set(true);
  }

  submitGatePass(): void {
    const property = this.activeProperty();
    const tenant = this.scopedTenants().find((item) => item.id === this.gateTenantId());
    if (!property || !tenant || !this.gateDate() || !this.gateTime() || !this.gateReason().trim() || !this.gateCreateVerified()) return;
    this.state.createGatePass({
      tenantName: tenant.name,
      propertyName: property.name,
      type: this.gateType(),
      requestedDate: this.gateDate(),
      requestedTime: this.gateTime(),
      returnDate: this.gateReturnDate() || undefined,
      returnTime: this.gateReturnTime() || undefined,
      reason: this.gateReason().trim()
    });
    this.showGateModal.set(false);
    this.notice.set('Gate pass created and added to this property history.');
  }

  updatePass(pass: GatePass, status: GatePass['status']): void {
    this.selectedPass.set(pass);
    this.passAction.set(status);
    this.passVerified.set(false);
  }

  closePassReview(): void {
    this.selectedPass.set(null);
  }

  submitPassReview(): void {
    const pass = this.selectedPass();
    if (!pass || !this.passVerified()) return;
    if (!this.state.updateGatePass(pass.id, this.passAction(), true)) {
      this.notice.set('Pass approval requires a completed verification.');
      return;
    }
    this.closePassReview();
    this.notice.set(`Gate pass ${this.passAction().toLowerCase()} successfully.`);
  }

  proposeRule(): void {
    const title = this.ruleTitle().trim();
    const description = this.ruleDescription().trim();
    if (!title || !description) return;
    this.state.proposeRule(title, description, 'Manager' satisfies PortalRole);
    this.ruleTitle.set('');
    this.ruleDescription.set('');
    this.notice.set('Rule proposal submitted. It will be visible to tenants after Admin approval.');
  }

  allocateMyBed(bedId: string): void {
    const profile = this.managerProfile();
    const property = this.residentProperty();
    const bed = this.availableSelfBeds().find((item) => item.id === bedId);
    if (!profile || !property || !bed || this.pendingSelfBedProposal()) {
      this.notice.set('That bed is no longer available or a bed request is already waiting for approval.');
      return;
    }
    this.state.submitSpaceProposal({
      managerEmail: this.email,
      managerName: profile.name,
      propertyId: property.id,
      propertyName: property.name,
      summary: `Manager bed allocation · Room ${bed.roomNumber}, Bed ${bed.label}`,
      payload: { kind: 'edit-bed', bedId: bed.id, status: 'Occupied', tenantName: profile.name, managerEmail: this.email }
    });
    this.notice.set('Your bed allocation request is waiting for Admin approval.');
  }

  handleKycFileChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.kycFileName.set(file.name);
  }

  submitOwnKyc(): void {
    if (!this.kycNumber().trim() || !this.kycFileName().trim()) {
      this.notice.set('Add a document number and select a file before submitting eKYC.');
      return;
    }
    this.state.updateManagerKyc(this.email, {
      type: this.kycType(),
      number: this.kycNumber().trim(),
      fileName: this.kycFileName(),
      status: 'Pending'
    });
    this.notice.set('Your eKYC update has been submitted for verification.');
  }

  closeSpaceDialog(): void {
    this.spaceDialog.set(null);
    this.selectedRoom.set(null);
    this.selectedBed.set(null);
  }
}
