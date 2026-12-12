import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';

import { provideMockApi } from '@mocks/http';
import { authGuard, guestGuard, roleGuard, roleHomeGuard } from './auth.guards';
import { AuthService } from './auth.service';

describe('auth guards', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideMockApi()] });
  });

  it('redirects signed-out users to login and signed-in users to their role home', () => {
    const router = TestBed.inject(Router);
    const auth = TestBed.inject(AuthService);
    const signedOut = TestBed.runInInjectionContext(() => authGuard({} as never, { url: '/admin/dashboard' } as never));
    expect(router.serializeUrl(signedOut as ReturnType<Router['createUrlTree']>)).toContain('/login');

    auth.user.set({ id: 'usr_manager_a', role: 'manager', name: 'Manager', email: 'manager@demo.pg' });
    auth.isAuthenticated.set(true);
    expect(auth.roleHome()).toBe('/manager/dashboard');
    const home = TestBed.runInInjectionContext(() => roleHomeGuard({} as never, {} as never));
    expect(router.serializeUrl(home as ReturnType<Router['createUrlTree']>)).toBe('/manager/dashboard');
  });

  it('redirects a user who does not match a protected role', () => {
    sessionStorage.setItem('pgm.v2.session', JSON.stringify({ userId: 'usr_tenant_1', token: 'mock.usr_tenant_1', issuedAt: new Date().toISOString(), user: { id: 'usr_tenant_1', role: 'tenant', name: 'Tenant', email: 'tenant@demo.pg' } }));
    TestBed.inject(AuthService);
    const result = TestBed.runInInjectionContext(() => roleGuard({ data: { role: 'admin' } } as never, {} as never));
    expect(TestBed.inject(Router).serializeUrl(result as ReturnType<Router['createUrlTree']>)).toBe('/tenant/home');
  });

  it('allows guests to visit login and redirects authenticated users away', () => {
    expect(TestBed.runInInjectionContext(() => guestGuard({} as never, {} as never))).toBe(true);
    const auth = TestBed.inject(AuthService);
    auth.user.set({ id: 'usr_admin', role: 'admin', name: 'Admin', email: 'admin@demo.pg' });
    auth.isAuthenticated.set(true);
    const result = TestBed.runInInjectionContext(() => guestGuard({} as never, {} as never));
    expect(TestBed.inject(Router).serializeUrl(result as ReturnType<Router['createUrlTree']>)).toBe('/admin/dashboard');
  });
});
