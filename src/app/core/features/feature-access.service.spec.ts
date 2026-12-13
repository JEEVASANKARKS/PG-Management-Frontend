import { TestBed } from '@angular/core/testing';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { provideMockApi } from '@mocks/http';
import { FeatureAccessService } from './feature-access.service';
import { MockDb } from '@mocks/db';

describe('FeatureAccessService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('resolves workspace and property flags as an AND', () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set({ id: 'usr_admin', role: 'admin', name: 'Admin', email: 'admin@demo.pg' });
    auth.isAuthenticated.set(true);
    const features = TestBed.inject(FeatureAccessService);
    expect(features.isEnabled('mess', 'prop_sunrise')).toBe(true);
    expect(features.isEnabled('visitors', 'prop_lotus')).toBe(false);
    expect(features.isEnabled('expenses', 'prop_urban')).toBe(false);
  });

  it('filters all-properties context to accessible enabled properties', () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set({ id: 'usr_manager_a', role: 'manager', name: 'Manager', email: 'manager@demo.pg', assignedPropertyIds: ['prop_sunrise', 'prop_lotus'] });
    auth.isAuthenticated.set(true);
    const context = TestBed.inject(PropertyContextService);
    const features = TestBed.inject(FeatureAccessService);
    expect(context.accessibleProperties().map((property) => property.id)).toEqual(['prop_sunrise', 'prop_lotus']);
    expect(features.isEnabledInContext('mess')).toBe(true);
    context.setContext('prop_lotus');
    expect(features.isEnabledInContext('visitors')).toBe(false);
    expect(context.setContext('prop_urban')).toBe(false);
  });

  it('fixes tenant context to the tenant property', () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set({ id: 'usr_tenant_1', role: 'tenant', name: 'Tenant', email: 'tenant@demo.pg', tenantId: 'ten_001' });
    auth.isAuthenticated.set(true);
    const context = TestBed.inject(PropertyContextService);
    expect(context.activeContext()).toBe('prop_sunrise');
    expect(context.setContext('all')).toBe(false);
    expect(context.scopePropertyIds()).toEqual(['prop_sunrise']);
  });
});
