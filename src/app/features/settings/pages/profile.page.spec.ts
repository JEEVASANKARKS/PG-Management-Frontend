import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { AuthService } from '@core/auth';
import { provideMockApi } from '@mocks/http';
import { ProfilePageComponent } from './profile.page';

describe('ProfilePageComponent', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [ProfilePageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting(), provideMockApi()],
    });
  });

  it('shows tenant stay summary', () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set({ id: 'usr_tenant_1', role: 'tenant', name: 'Tenant', email: 'tenant1@demo.pg', tenantId: 'ten_001' });
    auth.isAuthenticated.set(true);
    const fixture = TestBed.createComponent(ProfilePageComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.isTenant()).toBe(true);
  });
});
