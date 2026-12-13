import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { AuditPageComponent } from './audit.page';
import { AuditStore } from '../store/audit.store';

describe('AuditPageComponent', () => {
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
      imports: [AuditPageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('renders audit timeline and hides content when audit flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(AuditPageComponent);
    const store = TestBed.inject(AuditStore);
    fixture.detectChanges();
    await waitUntil(() => !store.loading() && store.items().length > 0);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.textContent).toContain('Audit timeline');
    expect(element.querySelector('[data-testid="audit-timeline-card"]')).not.toBeNull();
    expect(store.timelineItems().length).toBeGreaterThan(0);

    const context = TestBed.inject(PropertyContextService);
    context.setContext('prop_urban');
    fixture.detectChanges();
    expect(element.textContent).toContain('Audit is turned off');
    expect(element.querySelector('[data-testid="audit-timeline-card"]')).toBeNull();
  });
});
