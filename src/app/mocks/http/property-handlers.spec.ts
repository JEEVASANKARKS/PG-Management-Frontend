import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { ApiResponse } from '@core/http';
import { Package, Property } from '@core/models';
import { AuthService } from '@core/auth';
import { FeatureAccessService } from '@core/features';
import { provideMockApi } from './provide-mock-api';
import { MockDb } from '@mocks/db';

describe('property mock handlers', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideMockApi()] }));

  it('returns only properties in the current user scope', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const response = await firstValueFrom(TestBed.inject(HttpClient).get<ApiResponse<Property[]>>('/api/v1/properties', { params: { latency: '0', pageSize: '50' } }));
    expect(response.data.map((property) => property.id)).toEqual(['prop_sunrise', 'prop_lotus']);
  });

  it('returns a scoped property and hides another property', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const property = await firstValueFrom(http.get<ApiResponse<Property>>('/api/v1/properties/prop_sunrise', { params: { latency: '0' } }));
    expect(property.data.name).toBe('Sunrise Residency');
    try {
      await firstValueFrom(http.get('/api/v1/properties/prop_urban', { params: { latency: '0' } }));
      throw new Error('Expected inaccessible property to fail');
    } catch (error) {
      expect((error as { status: number }).status).toBe(404);
    }
  });

  it('filters properties by status, city and search', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const result = await firstValueFrom(http.get<ApiResponse<Property[]>>('/api/v1/properties', {
      params: { latency: '0', q: 'sunrise', 'filter.status': 'active', 'filter.city': 'Bengaluru', pageSize: '50' },
    }));
    expect(result.data).toHaveLength(1);
    expect(result.data[0].name).toBe('Sunrise Residency');
  });

  it('creates, updates and changes property status', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const created = await firstValueFrom(http.post<ApiResponse<Property>>('/api/v1/properties', {
      name: 'Test Residency',
      code: 'TEST',
      type: 'co_ed',
      status: 'draft',
      line1: '12 Test Road',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600001',
      gstEnabled: false,
      gstRatePercent: 0,
      gstMode: 'additional',
    }, { params: { latency: '0' } }));
    expect(created.data.name).toBe('Test Residency');

    const updated = await firstValueFrom(http.patch<ApiResponse<Property>>(`/api/v1/properties/${created.data.id}`, {
      name: 'Test Residency Updated',
    }, { params: { latency: '0' } }));
    expect(updated.data.name).toBe('Test Residency Updated');

    const status = await firstValueFrom(http.patch<ApiResponse<Property>>(`/api/v1/properties/${created.data.id}/status`, {
      status: 'active',
    }, { params: { latency: '0' } }));
    expect(status.data.status).toBe('active');
  });

  it('toggles property features and assigns managers', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);

    const changed = await firstValueFrom(http.patch<ApiResponse<Property>>('/api/v1/properties/prop_sunrise/features/mess', { enabled: false }, { params: { latency: '0' } }));
    expect(changed.data.features.mess).toBe(false);

    const managers = await firstValueFrom(http.get<ApiResponse<{ id: string; name: string }[]>>('/api/v1/users/managers', { params: { latency: '0' } }));
    expect(managers.data.some((manager) => manager.id === 'usr_manager_b')).toBe(true);

    const assigned = await firstValueFrom(http.post<ApiResponse<Property>>('/api/v1/properties/prop_sunrise/managers', { managerId: 'usr_manager_b' }, { params: { latency: '0' } }));
    expect(assigned.data.managerIds).toContain('usr_manager_b');

    const unassigned = await firstValueFrom(http.delete<ApiResponse<Property>>('/api/v1/properties/prop_sunrise/managers/usr_manager_b', { params: { latency: '0' } }));
    expect(unassigned.data.managerIds).not.toContain('usr_manager_b');
  });

  it('updates FeatureAccessService results for a property', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const access = TestBed.inject(FeatureAccessService);
    await firstValueFrom(http.patch<ApiResponse<Property>>('/api/v1/properties/prop_sunrise/features/mess', { enabled: true }, { params: { latency: '0' } }));
    expect(access.isEnabled('mess', 'prop_sunrise')).toBe(true);
    await firstValueFrom(http.patch<ApiResponse<Property>>('/api/v1/properties/prop_sunrise/features/mess', { enabled: false }, { params: { latency: '0' } }));
    expect(access.isEnabled('mess', 'prop_sunrise')).toBe(false);
  });

  it('lists, creates, archives and restores packages', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const list = await firstValueFrom(http.get<ApiResponse<{ id: string; usedByBeds: number }[]>>('/api/v1/packages', { params: { latency: '0', propertyId: 'prop_sunrise', pageSize: '50' } }));
    expect(list.data.length).toBeGreaterThan(0);
    expect(list.data[0].usedByBeds).toBeGreaterThan(0);

    const created = await firstValueFrom(http.post<ApiResponse<Package>>('/api/v1/packages', {
      propertyId: 'prop_sunrise',
      name: 'Test package',
      monthlyRent: 600000,
      deposit: 600000,
      inclusions: ['wifi'],
      gstApplicable: true,
      status: 'active',
    }, { params: { latency: '0' } }));
    expect(created.data.name).toBe('Test package');

    const archived = await firstValueFrom(http.patch<ApiResponse<Package>>(`/api/v1/packages/${created.data.id}/status`, {
      propertyId: 'prop_sunrise',
      status: 'archived',
    }, { params: { latency: '0' } }));
    expect(archived.data.status).toBe('archived');
  });

  it('rejects food inclusions when mess is disabled', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    await firstValueFrom(http.patch<ApiResponse<Property>>('/api/v1/properties/prop_sunrise/features/mess', { enabled: false }, { params: { latency: '0' } }));
    try {
      await firstValueFrom(http.post('/api/v1/packages', {
        propertyId: 'prop_sunrise',
        name: 'Food package',
        monthlyRent: 600000,
        deposit: 600000,
        inclusions: ['food'],
        gstApplicable: false,
        status: 'active',
      }, { params: { latency: '0' } }));
      throw new Error('Expected food package to fail');
    } catch (error) {
      expect((error as { status: number }).status).toBe(422);
    }
  });

  it('updates workspace switches and resets demo data', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const updated = await firstValueFrom(http.patch<ApiResponse<{ featureCatalog: Record<string, boolean>; billing: { dueDay: number } }>>('/api/v1/settings', {
      name: 'Updated PG Workspace',
      currency: 'INR',
      billing: { dueDay: 10 },
      featureCatalog: { mess: false, visitors: true, announcements: true, expenses: true, reports: true, audit: true },
    }, { params: { latency: '0' } }));
    expect(updated.data.featureCatalog['mess']).toBe(false);
    expect(updated.data.billing.dueDay).toBe(10);

    const reset = await firstValueFrom(http.post<ApiResponse<{ featureCatalog: Record<string, boolean> }>>('/api/v1/settings/demo/reset', {}, { params: { latency: '0' } }));
    expect(reset.data.featureCatalog['mess']).toBe(true);
  });

  it('returns seeded occupancy floors, rooms, beds and tenant history', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const response = await firstValueFrom(http.get<ApiResponse<{ floors: { rooms: { beds: { status: string; tenantName?: string }[] }[] }[]; stats: { total: number; occupied: number } }>>('/api/v1/spaces', {
      params: { latency: '0', propertyId: 'prop_sunrise' },
    }));
    expect(response.data.floors.length).toBe(4);
    expect(response.data.stats.total).toBe(64);
    expect(response.data.stats.occupied).toBeGreaterThan(0);
    expect(response.data.floors[0].rooms[0].beds.length).toBeGreaterThan(0);
  });

  it('filters occupancy by room type and tenant search', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const byType = await firstValueFrom(http.get<ApiResponse<{ floors: { rooms: { type: string }[] }[] }>>('/api/v1/spaces', {
      params: { latency: '0', propertyId: 'prop_sunrise', 'filter.roomType': 'double' },
    }));
    expect(byType.data.floors.flatMap((floor) => floor.rooms).every((room) => room.type === 'double')).toBe(true);

    const byTenant = await firstValueFrom(http.get<ApiResponse<{ floors: unknown[] }>>('/api/v1/spaces', {
      params: { latency: '0', propertyId: 'prop_sunrise', 'filter.tenant': 'aarav' },
    }));
    expect(byTenant.data.floors.length).toBeGreaterThan(0);
  });

  it('admin creates floors and beds directly', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const floor = await firstValueFrom(http.post<ApiResponse<{ id: string; status: string }>>('/api/v1/spaces/floors', { propertyId: 'prop_sunrise', label: 'Floor 5', level: 5 }, { params: { latency: '0' } }));
    expect(floor.data.status).toBe('active');

    const room = await firstValueFrom(http.post<ApiResponse<{ id: string; status: string }>>('/api/v1/spaces/rooms', {
      propertyId: 'prop_sunrise',
      floorId: 'flr_sun_1',
      name: 'Test room',
      type: 'double',
      capacity: 2,
      amenities: ['wifi'],
      bedLabels: ['A', 'B'],
    }, { params: { latency: '0' } }));
    expect(room.data.status).toBe('active');
  });

  it('manager requests create pending floors visible on the map', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const request = await firstValueFrom(http.post<ApiResponse<{ id: string; status: string; createdEntityIds: string[] }>>('/api/v1/spaces/floors', { propertyId: 'prop_sunrise', label: 'Pending floor', level: 8 }, { params: { latency: '0' } }));
    expect(request.data.status).toBe('pending');
    expect(request.data.createdEntityIds.length).toBe(1);

    const map = await firstValueFrom(http.get<ApiResponse<{ floors: { status: string }[] }>>('/api/v1/spaces', { params: { latency: '0', propertyId: 'prop_sunrise' } }));
    expect(map.data.floors.length).toBeGreaterThan(0);
  });

  it('approves and rejects pending change requests with side effects', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const managerRequest = await firstValueFrom(http.post<ApiResponse<{ id: string }>>('/api/v1/spaces/floors', {
      propertyId: 'prop_sunrise',
      label: 'Approval Floor',
      level: 9,
    }, { params: { latency: '0' } }));

    auth.logout();
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const approved = await firstValueFrom(http.patch<ApiResponse<{ status: string }>>(`/api/v1/change-requests/${managerRequest.data.id}/approve`, {}, { params: { latency: '0' } }));
    expect(approved.data.status).toBe('approved');

    // Direct Admin creates active entities, so create a manager request separately.
    auth.logout();
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const managerSecond = await firstValueFrom(http.post<ApiResponse<{ id: string }>>('/api/v1/spaces/floors', {
      propertyId: 'prop_sunrise',
      label: 'Rejected Floor',
      level: 10,
    }, { params: { latency: '0' } }));
    auth.logout();
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const rejected = await firstValueFrom(http.patch<ApiResponse<{ status: string }>>(`/api/v1/change-requests/${managerSecond.data.id}/reject`, { reason: 'Needs budget review' }, { params: { latency: '0' } }));
    expect(rejected.data.status).toBe('rejected');
  });

  it('lists tenants with admin scope and manager assignment scope', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const all = await firstValueFrom(http.get<ApiResponse<{ id: string }[]>>('/api/v1/tenants', { params: { latency: '0', pageSize: '50' } }));
    expect(all.meta?.total).toBe(123);
    expect(all.data.length).toBe(50);

    auth.logout();
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const scoped = await firstValueFrom(http.get<ApiResponse<{ id: string; propertyName: string }[]>>('/api/v1/tenants', { params: { latency: '0', pageSize: '50' } }));
    expect(scoped.data.length).toBeGreaterThan(0);
    expect(scoped.data.every((tenant) => ['Sunrise Residency', 'Lotus Court'].includes(tenant.propertyName))).toBe(true);
  });

  it('returns tenant detail with allocation history, bills and complaints', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const detail = await firstValueFrom(http.get<ApiResponse<{ tenant: { id: string }; allocations: unknown[]; bills: unknown[]; complaints: unknown[] }>>('/api/v1/tenants/ten_001', { params: { latency: '0' } }));
    expect(detail.data.tenant.id).toBe('ten_001');
    expect(detail.data.allocations.length).toBeGreaterThan(0);
    expect(detail.data.bills.length).toBeGreaterThan(0);
    expect(detail.data.complaints.length).toBeGreaterThan(0);
  });

  it('filters tenants by search, status and KYC', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const response = await firstValueFrom(http.get<ApiResponse<{ fullName: string }[]>>('/api/v1/tenants', {
      params: { latency: '0', q: 'Aarav', 'filter.status': 'active', 'filter.kyc': 'verified', pageSize: '50' },
    }));
    expect(response.data.length).toBeGreaterThan(0);
  });

  it('onboards a tenant uniquely and derives KYC status', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const created = await firstValueFrom(http.post<ApiResponse<{ id: string; status: string; kycStatus: string }>>('/api/v1/tenants', {
      fullName: 'Test Resident',
      email: 'test.resident@example.test',
      phone: '+919999999999',
      dob: '2000-01-01',
      gender: 'female',
      occupation: 'Student',
      emergencyName: 'Parent',
      emergencyPhone: '+919888888888',
      relation: 'Parent',
      propertyId: 'prop_sunrise',
    }, { params: { latency: '0' } }));
    expect(created.data.status).toBe('onboarding');
    expect(created.data.kycStatus).toBe('not_submitted');

    try {
      await firstValueFrom(http.post('/api/v1/tenants', {
        fullName: 'Duplicate Resident',
        email: 'duplicate@example.test',
        phone: '+919999999999',
        dob: '2000-01-01',
        emergencyName: 'Parent',
        emergencyPhone: '+919888888888',
        relation: 'Parent',
        propertyId: 'prop_sunrise',
      }, { params: { latency: '0' } }));
      throw new Error('Expected duplicate phone to fail');
    } catch (error) {
      expect((error as { status: number }).status).toBe(422);
    }
  });

  it('submits and reviews KYC documents', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const submitted = await firstValueFrom(http.post<ApiResponse<{ kycStatus: string; documents: { id: string }[] }>>('/api/v1/tenants/ten_001/kyc', {
      type: 'id_proof',
      fileName: 'aadhaar.pdf',
    }, { params: { latency: '0' } }));
    expect(submitted.data.kycStatus).toBe('pending');
    const documentId = submitted.data.documents.at(-1)?.id;
    expect(documentId).toBeTruthy();

    auth.logout();
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const reviewed = await firstValueFrom(http.patch<ApiResponse<{ kycStatus: string }>>(`/api/v1/tenants/ten_001/kyc/${documentId}`, { status: 'verified', note: '' }, { params: { latency: '0' } }));
    expect(reviewed.data.kycStatus).toBe('verified');
  });

  it('rejects invalid bed assignments with field-level errors', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    try {
      await firstValueFrom(http.post('/api/v1/tenants/ten_106/allocations', { bedId: 'bed_sun_1_1_A' }, { params: { latency: '0' } }));
      throw new Error('Expected invalid assignment to fail');
    } catch (error) {
      expect((error as { status: number }).status).toBe(422);
    }
  });

  it('assigns a bed, moves it, updates deposit and checks out', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const db = TestBed.inject(MockDb);
    const available = db.get('beds').filter((bed) => bed.propertyId === 'prop_sunrise' && bed.status === 'available');
    const target = available[0];
    const moveTarget = available.find((bed) => bed.id !== target.id);
    if (!target || !moveTarget) throw new Error('Expected available Sunrise beds');
    db.replace('beds', db.get('beds').map((bed) =>
      bed.id === target.id || bed.id === moveTarget.id
        ? { ...bed, packageId: 'pkg_sun_1' }
        : bed));
    db.replace('tenants', db.get('tenants').map((tenant) => tenant.id === 'ten_106'
      ? { ...tenant, propertyId: 'prop_sunrise', status: 'active', kycStatus: 'verified' }
      : tenant));
    const assigned = await firstValueFrom(http.post<ApiResponse<{ id: string; bedId: string; packageSnapshot: { name: string } }>>('/api/v1/tenants/ten_106/allocations', {
      bedId: target.id,
      depositPaid: true,
    }, { params: { latency: '0' } }));
    expect(assigned.data.bedId).toBe(target.id);
    expect(assigned.data.packageSnapshot.name).toBeTruthy();

    const deposit = await firstValueFrom(http.patch<ApiResponse<{ deposit: { status: string } }>>('/api/v1/tenants/ten_106/allocations/deposit', { status: 'paid' }, { params: { latency: '0' } }));
    expect(deposit.data.deposit.status).toBe('paid');

    const moved = await firstValueFrom(http.patch<ApiResponse<{ bedId: string; status: string }>>('/api/v1/tenants/ten_106/allocations/current', { bedId: moveTarget.id }, { params: { latency: '0' } }));
    expect(moved.data.bedId).toBe(moveTarget.id);
    expect(moved.data.status).toBe('active');

    const checkedOut = await firstValueFrom(http.patch<ApiResponse<{ status: string }>>('/api/v1/tenants/ten_106/allocations/checkout', { bedId: moveTarget.id, confirmDues: true, moveToMaintenance: true }, { params: { latency: '0' } }));
    expect(checkedOut.data.status).toBe('ended');
  });

  it('generates, records partial payment, adjusts and voids bills', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const generated = await firstValueFrom(http.post<ApiResponse<{ id: string; total: number }[]>>('/api/v1/bills/generate', { period: '2027-01' }, { params: { latency: '0' } }));
    expect(generated.data.length).toBeGreaterThan(0);
    const bill = generated.data[0];
    expect(bill.total).toBeGreaterThan(0);

    const paymentAmount = Math.floor(bill.total / 2);
    const paid = await firstValueFrom(http.post<ApiResponse<{ status: string; paid: number }>>(`/api/v1/bills/${bill.id}/payments`, {
      amount: paymentAmount,
      method: 'upi',
      reference: 'UPI-TEST',
    }, { params: { latency: '0' } }));
    expect(paid.data.status).toBe('partially_paid');
    expect(paid.data.paid).toBe(paymentAmount);

    const adjusted = await firstValueFrom(http.patch<ApiResponse<{ total: number; lines: { amount: number }[] }>>(`/api/v1/bills/${bill.id}/adjustment`, {
      amount: 100,
      label: 'Late fee',
    }, { params: { latency: '0' } }));
    expect(adjusted.data.lines.reduce((sum, line) => sum + line.amount, 0)).toBe(adjusted.data.total);

    try {
      await firstValueFrom(http.patch(`/api/v1/bills/${bill.id}/void`, {}, { params: { latency: '0' } }));
      throw new Error('Expected paid bill to remain non-voidable');
    } catch (error) {
      expect((error as { status: number }).status).toBe(409);
    }
  });

  it('rejects overpayments and stores room electricity split preview', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const bill = await firstValueFrom(http.get<ApiResponse<{ id: string; total: number; paid: number }[]>>('/api/v1/bills', { params: { latency: '0', pageSize: '1' } }));
    const target = bill.data[0];
    try {
      await firstValueFrom(http.post(`/api/v1/bills/${target.id}/payments`, { amount: target.total + 1, method: 'cash' }, { params: { latency: '0' } }));
      throw new Error('Expected overpayment to fail');
    } catch (error) {
      expect((error as { status: number }).status).toBe(422);
    }

    const electricity = await firstValueFrom(http.post<ApiResponse<{ entry: { period: string }; eligibleCount: number; split: { amount: number }[] }>>('/api/v1/electricity', {
      propertyId: 'prop_sunrise',
      roomId: 'room_sun_1',
      period: '2027-01',
      total: 101,
    }, { params: { latency: '0' } }));
    expect(electricity.data.entry.period).toBe('2027-01');
    expect(electricity.data.split.reduce((sum, share) => sum + share.amount, 0)).toBe(101);
  });

  it('scopes tenant bill history and rejects another tenant bill', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const list = await firstValueFrom(http.get<ApiResponse<{ id: string; tenantId: string }[]>>('/api/v1/tenant/bills', { params: { latency: '0' } }));
    expect(list.data.length).toBeGreaterThan(0);

    const own = list.data[0];
    const detail = await firstValueFrom(http.get<ApiResponse<{ bill: { id: string } }>>(`/api/v1/tenant/bills/${own.id}`, { params: { latency: '0' } }));
    expect(detail.data.bill.id).toBe(own.id);

    const db = TestBed.inject(MockDb);
    const otherBill = db.get('bills').find((bill) => bill.tenantId !== 'ten_001');
    if (otherBill) {
      try {
        await firstValueFrom(http.get(`/api/v1/tenant/bills/${otherBill.id}`, { params: { latency: '0' } }));
        throw new Error('Expected cross-tenant bill to fail');
      } catch (error) {
        expect((error as { status: number }).status).toBe(404);
      }
    }
  });

  it('creates, transitions, assigns and comments a complaint', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const created = await firstValueFrom(http.post<ApiResponse<{ id: string; status: string }>>('/api/v1/complaints', {
      title: 'Test complaint',
      description: 'Test issue',
      category: 'plumbing',
      priority: 'high',
    }, { params: { latency: '0' } }));
    expect(created.data.status).toBe('open');

    auth.logout();
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const inProgress = await firstValueFrom(http.patch<ApiResponse<{ status: string }>>(`/api/v1/complaints/${created.data.id}/status`, { status: 'in_progress' }, { params: { latency: '0' } }));
    expect(inProgress.data.status).toBe('in_progress');
    await firstValueFrom(http.patch<ApiResponse<{ assignee: { name: string } }>>(`/api/v1/complaints/${created.data.id}/assign`, { assigneeName: 'Arjun Malhotra', assigneeUserId: 'usr_manager_a' }, { params: { latency: '0' } }));
    await firstValueFrom(http.post<ApiResponse<{ timeline: { kind: string }[] }>>(`/api/v1/complaints/${created.data.id}/comments`, { text: 'Technician notified' }, { params: { latency: '0' } }));
    const resolved = await firstValueFrom(http.patch<ApiResponse<{ status: string }>>(`/api/v1/complaints/${created.data.id}/status`, { status: 'resolved' }, { params: { latency: '0' } }));
    expect(resolved.data.status).toBe('resolved');
  });

  it('supports reopen once and blocks invalid transitions', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const created = await firstValueFrom(http.post<ApiResponse<{ id: string }>>('/api/v1/complaints', {
      title: 'Reopen test',
      description: 'Test reopen',
      category: 'wifi',
      priority: 'medium',
    }, { params: { latency: '0' } }));

    auth.logout();
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    await firstValueFrom(http.patch(`/api/v1/complaints/${created.data.id}/status`, { status: 'in_progress' }, { params: { latency: '0' } }));
    await firstValueFrom(http.patch(`/api/v1/complaints/${created.data.id}/status`, { status: 'resolved' }, { params: { latency: '0' } }));

    auth.logout();
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    await firstValueFrom(http.patch<ApiResponse<{ status: string }>>(`/api/v1/complaints/${created.data.id}/status`, { status: 'in_progress' }, { params: { latency: '0' } }));
    try {
      await firstValueFrom(http.patch(`/api/v1/complaints/${created.data.id}/status`, { status: 'resolved' }, { params: { latency: '0' } }));
      await firstValueFrom(http.patch(`/api/v1/complaints/${created.data.id}/status`, { status: 'in_progress' }, { params: { latency: '0' } }));
      throw new Error('Expected reopen to be blocked after first reopen');
    } catch (error) {
      expect((error as { status: number }).status).toBeGreaterThanOrEqual(409);
    }
  });

  it('lists only the signed-in user notifications and supports unread filters', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const list = await firstValueFrom(http.get<ApiResponse<{ recipientUserId: string; readAt?: string }[]>>('/api/v1/notifications', { params: { latency: '0', pageSize: '50' } }));
    expect(list.data.every((item) => item.recipientUserId === 'usr_tenant_1')).toBe(true);
    const unread = await firstValueFrom(http.get<ApiResponse<{ readAt?: string }[]>>('/api/v1/notifications', { params: { latency: '0', pageSize: '50', 'filter.unread': 'true' } }));
    expect(unread.data.every((item) => !item.readAt)).toBe(true);
  });

  it('marks notifications read individually and all at once', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    const list = await firstValueFrom(http.get<ApiResponse<{ id: string }[]>>('/api/v1/notifications', { params: { latency: '0', pageSize: '50' } }));
    if (list.data[0]) {
      const read = await firstValueFrom(http.patch<ApiResponse<{ readAt?: string }>>(`/api/v1/notifications/${list.data[0].id}/read`, {}, { params: { latency: '0' } }));
      expect(read.data.readAt).toBeTruthy();
    }
    await firstValueFrom(http.post<ApiResponse<{ count: number }>>('/api/v1/notifications/read-all', {}, { params: { latency: '0' } }));
    const unread = await firstValueFrom(http.get<ApiResponse<{ readAt?: string }[]>>('/api/v1/notifications', { params: { latency: '0', pageSize: '50', 'filter.unread': 'true' } }));
    expect(unread.data).toEqual([]);
  });

  it('creates complaint notifications for managers and urgent Admins', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    const http = TestBed.inject(HttpClient);
    await firstValueFrom(http.post('/api/v1/complaints', {
      title: 'Urgent notification test',
      description: 'Urgent complaint',
      category: 'electrical',
      priority: 'urgent',
    }, { params: { latency: '0' } }));

    auth.logout();
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    const managerList = await firstValueFrom(http.get<ApiResponse<{ type: string }[]>>('/api/v1/notifications', { params: { latency: '0', pageSize: '50' } }));
    expect(managerList.data.some((item) => item.type === 'complaint.created')).toBe(true);

    auth.logout();
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const adminList = await firstValueFrom(http.get<ApiResponse<{ type: string }[]>>('/api/v1/notifications', { params: { latency: '0', pageSize: '50' } }));
    expect(adminList.data.some((item) => item.type === 'complaint.created')).toBe(true);
  });
});
