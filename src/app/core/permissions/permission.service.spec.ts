import { TestBed } from '@angular/core/testing';

import { User } from '@core/models';
import { provideMockApi } from '@mocks/http';
import { PermissionService } from './permission.service';

const users: Record<User['role'], User> = {
  admin: { id: 'usr_admin', role: 'admin', name: 'Admin', email: 'admin@demo.pg' },
  manager: { id: 'usr_manager_a', role: 'manager', name: 'Manager', email: 'manager@demo.pg', assignedPropertyIds: ['prop_sunrise', 'prop_lotus'] },
  tenant: { id: 'usr_tenant_1', role: 'tenant', name: 'Tenant', email: 'tenant@demo.pg', tenantId: 'ten_1' },
};

describe('PermissionService', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideMockApi()] }));

  it('matches the permission matrix for every role', () => {
    const permissions = TestBed.inject(PermissionService);
    const cases: [User['role'], string, boolean][] = [
      ['admin', 'property.manage', true], ['admin', 'space.request', false], ['admin', 'billing.manage', true],
      ['manager', 'space.request', true], ['manager', 'package.manage', false], ['manager', 'billing.manage', false],
      ['tenant', 'complaint.create', true], ['tenant', 'tenant.allocate', false], ['tenant', 'gatepass.request', true],
    ];
    for (const [role, permission, expected] of cases) expect(permissions.can(permission as never, users[role])).toBe(expected);
  });

  it('supports any-permission checks and scope helpers', () => {
    const permissions = TestBed.inject(PermissionService);
    expect(permissions.canAny(['space.request', 'package.manage'], users.manager)).toBe(true);
    expect(permissions.canAny(['package.manage', 'billing.manage'], users.tenant)).toBe(false);
    expect(permissions.accessibleProperties(users.admin)).toBe('all');
    expect(permissions.accessibleProperties(users.manager)).toEqual(['prop_sunrise', 'prop_lotus']);
    expect(permissions.accessibleProperties(users.tenant)).toBe('own');
  });
});
