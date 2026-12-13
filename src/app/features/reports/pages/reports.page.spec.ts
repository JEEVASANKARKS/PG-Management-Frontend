import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { ReportsPageComponent } from './reports.page';
import { ReportsStore } from '../store/reports.store';

describe('ReportsPageComponent', () => {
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
      imports: [ReportsPageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('switches report tabs and hides content when reports flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(ReportsPageComponent);
    const store = TestBed.inject(ReportsStore);
    fixture.detectChanges();
    await waitUntil(() => !store.loading() && store.hub() !== null);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Reports hub');
    expect(element.querySelector('[data-testid="export-report-btn"]')).not.toBeNull();
    expect(element.textContent).toContain('Sunrise Residency');

    fixture.componentInstance.selectTab('collections');
    fixture.detectChanges();
    expect(element.textContent).toContain('Collection');

    fixture.componentInstance.selectTab('complaints');
    fixture.detectChanges();
    expect(element.textContent).toContain('Avg resolution (hrs)');

    const context = TestBed.inject(PropertyContextService);
    context.setContext('prop_urban');
    fixture.detectChanges();
    expect(element.textContent).toContain('Reports is turned off');
    expect(element.querySelector('[data-testid="export-report-btn"]')).toBeNull();
  });
});
