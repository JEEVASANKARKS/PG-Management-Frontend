import { DeferBlockState, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { AdminDashboardPageComponent } from './admin-dashboard.page';
import { AdminDashboardStore } from '../store/admin-dashboard.store';

describe('AdminDashboardPageComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [AdminDashboardPageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();

    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
  });

  async function waitForStoreLoad(store: AdminDashboardStore): Promise<void> {
    const deadline = Date.now() + 2500;
    while ((store.loading() || !store.summary()) && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
  }

  it('renders KPIs, deferred charts, and tables from the API and updates when property context changes', async () => {
    const fixture = TestBed.createComponent(AdminDashboardPageComponent);
    const store = TestBed.inject(AdminDashboardStore);
    const context = TestBed.inject(PropertyContextService);

    fixture.detectChanges();
    await waitForStoreLoad(store);
    fixture.detectChanges();

    const deferBlocks = await fixture.getDeferBlocks();
    expect(deferBlocks.length).toBeGreaterThan(0);
    await deferBlocks[0].render(DeferBlockState.Complete);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('All properties');
    expect(element.textContent).toContain(`${store.kpis()!.occupancyPercent}%`);
    expect(element.querySelector('app-admin-dashboard-charts')).not.toBeNull();
    expect(element.querySelectorAll('ui-bar-chart').length).toBe(2);
    expect(element.querySelectorAll('ui-line-chart').length).toBe(1);
    expect(element.querySelectorAll('ui-donut').length).toBe(1);
    expect(element.textContent).toContain('Pending approvals');
    expect(element.textContent).toContain('Overdue tenants');
    expect(element.textContent).toContain('Recent activity');

    const allTotalBeds = store.kpis()!.totalBeds;

    context.setContext('prop_sunrise');
    fixture.detectChanges();
    await waitForStoreLoad(store);
    fixture.detectChanges();

    const updatedBlocks = await fixture.getDeferBlocks();
    if (updatedBlocks.length > 0) {
      await updatedBlocks[0].render(DeferBlockState.Complete);
      fixture.detectChanges();
    }

    expect(element.textContent).toContain('Sunrise Residency');
    expect(store.summary()?.propertyId).toBe('prop_sunrise');
    expect(store.kpis()!.totalBeds).toBeLessThan(allTotalBeds);
    expect(element.textContent).toContain(`${store.kpis()!.occupiedBeds} of ${store.kpis()!.totalBeds} beds occupied`);
  }, 10000);
});
