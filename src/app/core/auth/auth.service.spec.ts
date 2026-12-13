import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';

import { provideMockApi } from '@mocks/http';
import { AuthService, SESSION_STORAGE_KEY } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideMockApi()] });
  });

  afterEach(() => sessionStorage.clear());

  it('logs in through the mock API and restores the stored session', async () => {
    const auth = TestBed.inject(AuthService);
    const user = await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));

    expect(user.role).toBe('admin');
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.roleHome()).toBe('/admin/dashboard');
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toContain('usr_admin');

    const restored = TestBed.inject(AuthService);
    expect(restored.user()?.id).toBe('usr_admin');
  });

  it('discards malformed sessions and rejects invalid credentials', async () => {
    sessionStorage.setItem(SESSION_STORAGE_KEY, '{invalid');
    const auth = TestBed.inject(AuthService);
    expect(auth.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();

    try {
      await firstValueFrom(auth.login('admin@demo.pg', 'wrong'));
      throw new Error('Expected invalid credentials to fail');
    } catch {
      expect(auth.isAuthenticated()).toBe(false);
    }
  });

  it('logs in manager and tenant demo accounts to their role homes', async () => {
    const auth = TestBed.inject(AuthService);

    const manager = await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
    expect(manager.role).toBe('manager');
    expect(auth.roleHome(manager)).toBe('/manager/dashboard');

    auth.logout();
    const tenant = await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));
    expect(tenant.role).toBe('tenant');
    expect(auth.roleHome(tenant)).toBe('/tenant/home');
  });
});
