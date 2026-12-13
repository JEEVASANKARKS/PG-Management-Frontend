import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { VisitorsPageComponent } from './visitors.page';
import { VisitorsStore } from '../store/visitors.store';

describe('VisitorsPageComponent', () => {
  async function waitUntil(predicate: () => boolean): Promise<void> {
    const deadline = Date.now() + 2500;
    while (!predicate() && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
  }

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [VisitorsPageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('shows visitor log and gate passes for manager and hides content when flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('manager@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(VisitorsPageComponent);
    const store = TestBed.inject(VisitorsStore);
    fixture.detectChanges();
    await waitUntil(() => !store.loading() && store.visitors().length > 0);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Visitors & gate pass');
    expect(element.querySelector('[data-testid="log-visitor-btn"]')).not.toBeNull();
    expect(store.visitors().length).toBeGreaterThan(0);

    fixture.componentInstance.switchTab('gate_passes');
    fixture.detectChanges();
    await waitUntil(() => !store.loading() && store.gatePasses().length > 0);
    fixture.detectChanges();
    expect(store.gatePasses().length).toBeGreaterThan(0);

    const context = TestBed.inject(PropertyContextService);
    context.setContext('prop_lotus');
    fixture.detectChanges();
    expect(element.textContent).toContain('Visitors & gate pass is turned off');
    expect(element.querySelector('[data-testid="log-visitor-btn"]')).toBeNull();
  });

  it('shows tenant gate pass view and request action', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(VisitorsPageComponent);
    const store = TestBed.inject(VisitorsStore);
    fixture.detectChanges();
    await waitUntil(() => !store.loading() && store.gatePasses().length > 0);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Gate pass');
    expect(element.querySelector('[data-testid="request-gatepass-btn"]')).not.toBeNull();
    expect(store.gatePasses().every((item) => item.tenantId === 'ten_001')).toBe(true);
  });
});
