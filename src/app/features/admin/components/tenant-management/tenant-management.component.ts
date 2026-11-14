import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminStateService } from '../../services/admin-state.service';
import { Tenant } from '../../models/admin.models';

@Component({
  selector: 'app-tenant-management',
  standalone: true,
  imports: [ReactiveFormsModule],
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
    deposit: [27000, [Validators.required, Validators.min(1)]]
  });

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
      monthlyRent: 13500,
      deposit: value.deposit,
      depositStatus: 'Pending',
      kycStatus: 'Pending',
      agreementAccepted: false,
      emergencyContact: value.emergencyContact,
      permanentAddress: value.permanentAddress,
      status: 'Active'
    };
    this.state.addTenant(tenant);
    this.tenantForm.reset({ name: '', email: '', phone: '', propertyName: 'Nestoria Koramangala', roomNumber: '102', bedLabel: 'B', emergencyContact: '', permanentAddress: '', deposit: 27000 });
  }

  verify(tenant: Tenant): void {
    this.state.updateTenant(tenant.id, { kycStatus: 'Verified' });
  }

  signAgreement(tenant: Tenant): void {
    this.state.updateTenant(tenant.id, { agreementAccepted: true });
  }

  pendingKyc(): number {
    return this.state.tenants().filter((tenant) => tenant.kycStatus === 'Pending').length;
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
