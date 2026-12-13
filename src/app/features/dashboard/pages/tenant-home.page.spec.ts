import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { TenantHomePageComponent } from './tenant-home.page';
import { TenantHomeStore } from '../store/tenant-home.store';

describe('TenantHomePageComponent', () => {
  async function waitForStoreLoad(store: TenantHomeStore): Promise<void> {
    const deadline = Date.now() + 2500;
    while ((store.loading() || !store.home()) && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
  }

  it('renders stay, current bill, complaints, and feature-flagged cards when enabled', async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TenantHomePageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();

    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(TenantHomePageComponent);
    const store = TestBed.inject(TenantHomeStore);
    fixture.detectChanges();
    await waitForStoreLoad(store);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('My stay');
    expect(element.textContent).toContain('Sunrise Residency');
    expect(element.textContent).toContain('Current bill');
    expect(element.textContent).toContain('Open complaints');
    expect(element.querySelector('[data-testid="tenant-announcements-card"]')).not.toBeNull();
    expect(element.querySelector('[data-testid="tenant-mess-card"]')).not.toBeNull();
    expect(element.querySelector('[data-testid="tenant-gate-pass-action"]')).not.toBeNull();
  });

  it('hides announcements, mess menu, and gate pass quick action when flags are disabled', async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [TenantHomePageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();

    const db = TestBed.inject(MockDb);
    db.resetAndReseed();
    const urbanTenant = db.get('tenants').find((tenant) => tenant.propertyId === 'prop_urban');
    expect(urbanTenant).toBeDefined();

    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login(urbanTenant!.email, 'demo1234'));

    const fixture = TestBed.createComponent(TenantHomePageComponent);
    const store = TestBed.inject(TenantHomeStore);
    fixture.detectChanges();
    await waitForStoreLoad(store);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('My stay');
    expect(element.querySelector('[data-testid="tenant-announcements-card"]')).toBeNull();
    expect(element.querySelector('[data-testid="tenant-mess-card"]')).toBeNull();
    expect(element.querySelector('[data-testid="tenant-gate-pass-action"]')).toBeNull();
  });
});
