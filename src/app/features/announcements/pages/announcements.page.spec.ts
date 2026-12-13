import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { MockDb } from '@mocks/db';
import { provideMockApi } from '@mocks/http';
import { AnnouncementsPageComponent } from './announcements.page';
import { AnnouncementsStore } from '../store/announcements.store';

describe('AnnouncementsPageComponent', () => {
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
      imports: [AnnouncementsPageComponent],
      providers: [provideMockApi(true), provideRouter([])],
    }).compileComponents();
    TestBed.inject(MockDb).resetAndReseed();
  });

  it('shows pinned-first feed with create/edit controls for admin and hides when flag is off', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('admin@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(AnnouncementsPageComponent);
    const store = TestBed.inject(AnnouncementsStore);
    fixture.detectChanges();
    await waitUntil(() => !store.loading() && store.items().length > 0);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[data-testid="new-announcement-btn"]')).not.toBeNull();
    expect(store.items()[0].pinned).toBe(true);
    expect(element.querySelector(`[data-testid="edit-announcement-${store.items()[0].id}"]`)).not.toBeNull();

    const context = TestBed.inject(PropertyContextService);
    context.setContext('prop_urban');
    fixture.detectChanges();
    expect(element.textContent).toContain('Announcements is turned off');
    expect(element.querySelector('[data-testid="announcements-feed"]')).toBeNull();
  });

  it('shows read-only feed for tenant without create or edit actions', async () => {
    const auth = TestBed.inject(AuthService);
    await firstValueFrom(auth.login('tenant1@demo.pg', 'demo1234'));

    const fixture = TestBed.createComponent(AnnouncementsPageComponent);
    const store = TestBed.inject(AnnouncementsStore);
    fixture.detectChanges();
    await waitUntil(() => !store.loading() && store.items().length > 0);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('[data-testid="announcements-feed"]')).not.toBeNull();
    expect(element.querySelector('[data-testid="new-announcement-btn"]')).toBeNull();
    expect(element.querySelector(`[data-testid="edit-announcement-${store.items()[0].id}"]`)).toBeNull();
  });
});
