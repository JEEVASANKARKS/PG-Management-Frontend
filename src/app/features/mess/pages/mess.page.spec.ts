import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { MessPageComponent } from './mess.page';
import { MessStore } from '../store/mess.store';

describe('MessPageComponent', () => {
  async function waitForLoad(store: MessStore): Promise<void> {
    const deadline = Date.now() + 2500;
    while (store.loading() && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 30));
    }
  }

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [MessPageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('lets admin view and edit weekly meals and timings while showing enabled-property hint', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(MessPageComponent);
    const store = TestBed.inject(MessStore);
    fixture.detectChanges();
    await waitForLoad(store);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Dining timings');
    expect(element.textContent).toContain('Showing properties with Mess enabled: Sunrise Residency, Lotus Court');
    expect(element.querySelector('[data-testid="mess-edit-timings-btn"]')).not.toBeNull();
    expect(element.querySelector('[data-testid="mess-edit-day-1"]')).not.toBeNull();

    await store.saveDay('prop_sunrise', 1, {
      breakfast: 'Masala dosa',
      lunch: 'Rajma chawal',
      snacks: 'Filter coffee',
      dinner: 'Phulka and sabzi',
    });
    fixture.detectChanges();
    expect(element.textContent).toContain('Masala dosa');
  });

  it('shows read-only menu for tenant and hides menu when mess flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(MessPageComponent);
    const store = TestBed.inject(MessStore);
    fixture.detectChanges();
    await waitForLoad(store);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Dining timings');
    expect(element.querySelector('[data-testid="mess-edit-timings-btn"]')).toBeNull();
    expect(element.querySelector('[data-testid="mess-edit-day-1"]')).toBeNull();

    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));
    const context = TestBed.inject(PropertyContextService);
    context.setContext('prop_urban');
    fixture.detectChanges();

    expect(element.textContent).toContain('Mess is turned off');
    expect(element.querySelector('[data-testid="mess-day-1"]')).toBeNull();
  });
});
