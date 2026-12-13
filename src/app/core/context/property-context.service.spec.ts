import { TestBed } from '@angular/core/testing';

import { AuthService } from '@core/auth';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { PropertyContextService } from './property-context.service';

describe('PropertyContextService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('checks ownsProperty and scopePropertyIds for admin and manager', () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set({
      id: 'usr_manager_a',
      role: 'manager',
      name: 'Manager',
      email: 'manager@demo.pg',
      assignedPropertyIds: ['prop_sunrise', 'prop_lotus'],
    });
    auth.isAuthenticated.set(true);

    const context = TestBed.inject(PropertyContextService);
    expect(context.ownsProperty('prop_sunrise')).toBe(true);
    expect(context.ownsProperty('prop_urban')).toBe(false);
    expect(context.scopePropertyIds()).toEqual(['prop_sunrise', 'prop_lotus']);

    expect(context.setContext('prop_sunrise')).toBe(true);
    expect(context.scopePropertyIds()).toEqual(['prop_sunrise']);
    expect(context.setContext('prop_urban')).toBe(false);
  });
});
