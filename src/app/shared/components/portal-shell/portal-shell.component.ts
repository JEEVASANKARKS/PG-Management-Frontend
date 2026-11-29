import { Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { DateTimeService } from '../../../core/preferences/date-time.service';
import { NotificationService } from '../../../core/notifications/notification.service';
import { PgMockStateService, PortalRole } from '../../../core/pg-mock-state.service';
import { ThemeSwitcherComponent } from '../theme-switcher/theme-switcher.component';
import { environment } from '../../../../environments/environment';

export interface PortalNavigationItem {
  label: string;
  route: string;
  queryParams?: Record<string, string>;
}

@Component({
  selector: 'app-portal-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, ThemeSwitcherComponent],
  templateUrl: './portal-shell.component.html'
})
export class PortalShellComponent {
  readonly role = input.required<PortalRole>();
  readonly navigation = input.required<PortalNavigationItem[]>();
  readonly auth = inject(AuthService);
  readonly clock = inject(DateTimeService);
  readonly notifications = inject(NotificationService);
  readonly pg = inject(PgMockStateService);
  readonly showRolePreview = !environment.production;
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);
  readonly notificationsOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  toggleNotifications(): void {
    this.notificationsOpen.update((open) => !open);
  }

  setPortal(value: string): void {
    if (value === 'Manager' && this.auth.canAccess('Manager')) void this.router.navigateByUrl('/manager');
    else if (value === 'Tenant' && this.auth.canAccess('Tenant')) void this.router.navigateByUrl('/tenant');
  }

  setPreviewRole(value: string): void {
    if (value !== 'Admin' && value !== 'Manager' && value !== 'Tenant') return;
    if (value === 'Manager' && !this.pg.features().enableManagers) return;
    const email = this.auth.session()?.email ?? 'preview@nestoria.local';
    this.auth.signIn(email, value);
    void this.router.navigateByUrl(value === 'Admin' ? '/admin' : value === 'Manager' ? '/manager' : '/tenant');
  }

  signOut(): void {
    this.auth.signOut();
    void this.router.navigateByUrl('/login');
  }
}
