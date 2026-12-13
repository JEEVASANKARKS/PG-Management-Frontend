import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { ExpensesPageComponent } from './expenses.page';
import { ExpensesStore } from '../store/expenses.store';

describe('ExpensesPageComponent', () => {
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
      imports: [ExpensesPageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('renders monthly summary against collections, expense table, and hides when flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(ExpensesPageComponent);
    const store = TestBed.inject(ExpensesStore);
    fixture.detectChanges();
    await waitUntil(() => !store.loading() && store.items().length > 0);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Collections (');
    expect(element.textContent).toContain('Expenses (');
    expect(element.textContent).toContain('Net (');
    expect(element.querySelector('[data-testid="export-expenses-btn"]')).not.toBeNull();
    expect(element.querySelector('[data-testid="log-expense-btn"]')).not.toBeNull();

    const context = TestBed.inject(PropertyContextService);
    context.setContext('prop_lotus');
    fixture.detectChanges();
    expect(element.textContent).toContain('Expenses is turned off');
    expect(element.querySelector('[data-testid="log-expense-btn"]')).toBeNull();
  });
});
