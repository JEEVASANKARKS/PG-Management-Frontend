import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { ManagerDashboardPageComponent } from './manager-dashboard.page';
import { ManagerDashboardStore } from '../store/manager-dashboard.store';

describe('ManagerDashboardPageComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ManagerDashboardPageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();

    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));
  });

  async function waitForStoreLoad(store: ManagerDashboardStore): Promise<void> {
    const deadline = Date.now() + 2500;
    while ((store.loading() || !store.summary()) && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
  }

  it('shows scoped manager metrics and hides visitors when switching to a property with visitors disabled', async () => {
    const fixture = TestBed.createComponent(ManagerDashboardPageComponent);
    const store = TestBed.inject(ManagerDashboardStore);
    const context = TestBed.inject(PropertyContextService);

    fixture.detectChanges();
    await waitForStoreLoad(store);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('All assigned properties');
    expect(element.textContent).toContain(`${store.kpis()!.occupancyPercent}%`);
    expect(element.textContent).toContain('Open complaints');
    expect(element.textContent).toContain('Pending KYC');
    expect(element.textContent).toContain('My pending requests');
    expect(element.textContent).toContain('Upcoming dues');
    expect(element.querySelector('[data-testid="manager-visitors-card"]')).not.toBeNull();

    context.setContext('prop_lotus');
    fixture.detectChanges();
    await waitForStoreLoad(store);
    fixture.detectChanges();

    expect(element.textContent).toContain('Lotus Court');
    expect(store.summary()?.propertyId).toBe('prop_lotus');
    expect(element.querySelector('[data-testid="manager-visitors-card"]')).toBeNull();
  });
});
