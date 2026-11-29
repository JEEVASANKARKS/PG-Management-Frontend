import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { Tenant } from '../../models/admin.models';

@Component({
  selector: 'app-tenant-management',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './tenant-management.component.html'
})
export class TenantManagementComponent {
  readonly state = inject(AdminStateService);
  private readonly fb = inject(FormBuilder);
  readonly tenantForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.minLength(10)]],
    propertyName: ['Nestoria Koramangala', Validators.required],
    roomNumber: ['102', Validators.required],
    bedLabel: ['B', Validators.required],
    emergencyContact: ['', Validators.required],
    permanentAddress: ['', [Validators.required, Validators.minLength(8)]],
    deposit: [27000, [Validators.required, Validators.min(1)]],
    monthlyRent: [13500, [Validators.required, Validators.min(1)]],
    photoName: [''],
    kycType: ['Aadhaar' as string, Validators.required],
    kycNumber: ['', Validators.required],
    kycDocumentName: ['', Validators.required]
  });
  isCreateOpen = false;
  selectedTenant: Tenant | null = null;
  readonly activeTab = signal<'pending' | 'all'>('pending');
  readonly tenantSearch = signal('');
  readonly filteredTenants = computed(() => {
    const tenants = this.state.tenants();
    const query = this.tenantSearch().trim().toLowerCase();
    const view = this.activeTab() === 'pending'
      ? tenants.filter((tenant) => tenant.kycStatus === 'Pending' || tenant.depositStatus === 'Pending' || !tenant.agreementAccepted)
      : tenants;
    return view.filter((tenant) => !query || [
      tenant.name,
      tenant.email,
      tenant.phone,
      tenant.roomNumber,
      tenant.bedLabel,
      tenant.status,
      tenant.kycStatus,
      tenant.propertyName
    ].some((value) => value.toLowerCase().includes(query)));
  });

  openCreate(): void {
    this.isCreateOpen = true;
  }

  closeCreate(): void {
    this.isCreateOpen = false;
  }

  openTenant(tenant: Tenant): void {
    this.selectedTenant = tenant;
  }

  closeTenant(): void {
    this.selectedTenant = null;
  }

  setFileControl(control: 'photoName' | 'kycDocumentName', event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.tenantForm.controls[control].setValue(file.name);
  }

  submitOnboarding(): void {
    if (this.tenantForm.invalid) {
      this.tenantForm.markAllAsTouched();
      return;
    }
    const value = this.tenantForm.getRawValue();
    const property = this.state.properties().find((item) => item.name === value.propertyName);
    const tenant: Tenant = {
      id: `tenant-${Date.now()}`,
      name: value.name,
      email: value.email,
      phone: value.phone,
      propertyId: property?.id || 'property-1',
      propertyName: value.propertyName,
      roomNumber: value.roomNumber,
      bedLabel: value.bedLabel,
      moveInDate: new Date().toISOString().slice(0, 10),
      monthlyRent: value.monthlyRent,
      deposit: value.deposit,
      depositStatus: 'Pending',
      kycStatus: 'Pending',
      agreementAccepted: false,
      emergencyContact: value.emergencyContact,
      permanentAddress: value.permanentAddress,
      status: 'Active',
      photoName: value.photoName || undefined,
      kycDocument: { type: value.kycType, number: value.kycNumber, fileName: value.kycDocumentName, status: 'Pending' }
    };
    this.state.addTenant(tenant);
    this.tenantForm.reset({ name: '', email: '', phone: '', propertyName: 'Nestoria Koramangala', roomNumber: '102', bedLabel: 'B', emergencyContact: '', permanentAddress: '', deposit: 27000, monthlyRent: 13500, photoName: '', kycType: 'Aadhaar', kycNumber: '', kycDocumentName: '' });
    this.isCreateOpen = false;
  }

  verify(tenant: Tenant): void {
    this.state.updateTenantKyc(tenant.id, 'Verified');
    this.closeTenant();
  }

  reject(tenant: Tenant): void {
    this.state.updateTenantKyc(tenant.id, 'Rejected');
    this.closeTenant();
  }

  signAgreement(tenant: Tenant): void {
    this.state.updateTenant(tenant.id, { agreementAccepted: true });
    this.selectedTenant = { ...tenant, agreementAccepted: true };
  }

  pendingKyc(): number {
    return this.state.tenants().filter((tenant) => tenant.kycStatus === 'Pending').length;
  }

  pendingActionCount(): number {
    return this.state.tenants().filter((tenant) =>
      tenant.kycStatus === 'Pending' || tenant.depositStatus === 'Pending' || !tenant.agreementAccepted).length;
  }

  pendingDeposits(): number {
    return this.state.tenants().filter((tenant) => tenant.depositStatus === 'Pending').length;
  }

  signedAgreements(): number {
    return this.state.tenants().filter((tenant) => tenant.agreementAccepted).length;
  }

  fieldInvalid(name: keyof typeof this.tenantForm.controls): boolean {
    const field = this.tenantForm.controls[name];
    return field.invalid && (field.dirty || field.touched);
  }
}
