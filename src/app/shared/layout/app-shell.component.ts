import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '@core/auth';
import { PropertyContextService } from '@core/context';
import { FeatureAccessService } from '@core/features';
import { FeatureKey, Role } from '@core/models';
import { PermissionKey, PermissionService } from '@core/permissions';
import { ThemeService } from '@core/theme';
import { MockDb } from '@mocks/db';
import { ApprovalsStore } from '@features/approvals';
import { NotificationsStore } from '@features/notifications';
import { UiAvatarComponent, UiIconComponent } from '@shared/ui';

export interface ShellNavItem {
  label: string;
  path: string;
  icon: string;
  permission?: PermissionKey;
  feature?: FeatureKey;
  group: 'Primary' | 'Operations' | 'Workspace';
}

export function shellNavItems(role: Role, enabledFeatures: readonly FeatureKey[] = []): ShellNavItem[] {
  const nav: ShellNavItem[] = role === 'admin'
    ? [
        { label: 'Dashboard', path: 'dashboard', icon: 'grid', group: 'Primary' },
        { label: 'Properties', path: 'properties', icon: 'building', permission: 'property.view', group: 'Primary' },
        { label: 'Spaces', path: 'spaces', icon: 'bed', permission: 'space.view', group: 'Operations' },
        { label: 'Tenants', path: 'tenants', icon: 'users', permission: 'tenant.view', group: 'Operations' },
        { label: 'Billing', path: 'billing', icon: 'receipt', permission: 'billing.view', group: 'Operations' },
        { label: 'Complaints', path: 'complaints', icon: 'message', permission: 'complaint.view', group: 'Operations' },
        { label: 'Approvals', path: 'approvals', icon: 'check', permission: 'approval.view', group: 'Operations' },
        { label: 'Notifications', path: 'notifications', icon: 'bell', permission: 'notification.view', group: 'Workspace' },
        { label: 'Settings', path: 'settings', icon: 'settings', permission: 'settings.manage', group: 'Workspace' },
        { label: 'Profile', path: 'profile', icon: 'user', group: 'Workspace' },
        { label: 'Mess', path: 'mess', icon: 'utensils', feature: 'mess', permission: 'mess.view', group: 'Workspace' },
        { label: 'Visitors', path: 'visitors', icon: 'ticket', feature: 'visitors', permission: 'visitor.manage', group: 'Workspace' },
        { label: 'Announcements', path: 'announcements', icon: 'megaphone', feature: 'announcements', permission: 'announcement.view', group: 'Workspace' },
        { label: 'Expenses', path: 'expenses', icon: 'wallet', feature: 'expenses', permission: 'expense.manage', group: 'Workspace' },
        { label: 'Reports', path: 'reports', icon: 'chart', feature: 'reports', permission: 'report.view', group: 'Workspace' },
        { label: 'Audit', path: 'audit', icon: 'history', feature: 'audit', permission: 'audit.view', group: 'Workspace' },
      ]
    : role === 'manager'
      ? [
          { label: 'Dashboard', path: 'dashboard', icon: 'grid', group: 'Primary' },
          { label: 'Properties', path: 'properties', icon: 'building', permission: 'property.view', group: 'Primary' },
          { label: 'Spaces', path: 'spaces', icon: 'bed', permission: 'space.view', group: 'Operations' },
          { label: 'Requests', path: 'requests', icon: 'check', permission: 'approval.view', group: 'Operations' },
          { label: 'Tenants', path: 'tenants', icon: 'users', permission: 'tenant.view', group: 'Operations' },
          { label: 'Billing', path: 'billing', icon: 'receipt', permission: 'billing.view', group: 'Operations' },
          { label: 'Complaints', path: 'complaints', icon: 'message', permission: 'complaint.view', group: 'Operations' },
          { label: 'Notifications', path: 'notifications', icon: 'bell', permission: 'notification.view', group: 'Workspace' },
          { label: 'Profile', path: 'profile', icon: 'user', group: 'Workspace' },
          { label: 'Mess', path: 'mess', icon: 'utensils', feature: 'mess', permission: 'mess.view', group: 'Workspace' },
          { label: 'Visitors', path: 'visitors', icon: 'ticket', feature: 'visitors', permission: 'visitor.manage', group: 'Workspace' },
          { label: 'Announcements', path: 'announcements', icon: 'megaphone', feature: 'announcements', permission: 'announcement.view', group: 'Workspace' },
        ]
      : [
          { label: 'Home', path: 'home', icon: 'grid', group: 'Primary' },
          { label: 'Bills', path: 'bills', icon: 'receipt', permission: 'billing.view', group: 'Operations' },
          { label: 'Complaints', path: 'complaints', icon: 'message', permission: 'complaint.view', group: 'Operations' },
          { label: 'Notifications', path: 'notifications', icon: 'bell', permission: 'notification.view', group: 'Workspace' },
          { label: 'Profile', path: 'profile', icon: 'user', group: 'Workspace' },
          { label: 'Mess', path: 'mess', icon: 'utensils', feature: 'mess', permission: 'mess.view', group: 'Workspace' },
          { label: 'Gate pass', path: 'gate-pass', icon: 'ticket', feature: 'visitors', permission: 'gatepass.request', group: 'Workspace' },
          { label: 'Announcements', path: 'announcements', icon: 'megaphone', feature: 'announcements', permission: 'announcement.view', group: 'Workspace' },
        ];
  return nav.filter((item) => !item.feature || enabledFeatures.includes(item.feature));
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, UiAvatarComponent, UiIconComponent],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
})
export class AppShellComponent {
  readonly auth = inject(AuthService);
  readonly permissions = inject(PermissionService);
  readonly features = inject(FeatureAccessService);
  readonly context = inject(PropertyContextService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly db = inject(MockDb);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  readonly approvals = inject(ApprovalsStore);
  readonly notifications = inject(NotificationsStore);

  readonly collapsed = signal(false);
  readonly paletteOpen = signal(false);
  readonly paletteQuery = signal('');
  readonly paletteActions = signal<{ label: string; path: string }[]>([]);
  readonly moreOpen = signal(false);
  readonly role = computed(() => this.auth.user()?.role ?? 'tenant');
  readonly navItems = computed(() => shellNavItems(this.role(), this.features.activeFeatures())
    .filter((item) => !item.permission || this.permissions.can(item.permission)));
  readonly groups = computed(() => {
    const names: readonly ('Primary' | 'Operations' | 'Workspace')[] = ['Primary', 'Operations', 'Workspace'];
    return names
      .map((name) => ({ name, items: this.navItems().filter((item) => item.group === name) }))
      .filter((group) => group.items.length > 0);
  });
  readonly bottomItems = computed(() => this.navItems().filter((item) => ['Home', 'Dashboard', 'Bills', 'Properties', 'Complaints', 'Notifications', 'Profile', 'Spaces', 'Tenants'].includes(item.label)).slice(0, 4));
  readonly moreItems = computed(() => this.navItems().filter((item) => !this.bottomItems().includes(item)));
  readonly basePath = computed(() => `/${this.role()}`);
  readonly title = computed(() => {
    const segment = this.router.url.split('/').filter(Boolean)[1];
    return this.navItems().find((item) => item.path === segment)?.label ?? 'Workspace';
  });
  readonly unreadCount = computed(() => this.db.get('notifications')
    .filter((item) => item.recipientUserId === this.auth.user()?.id && !item.readAt)
    .length);

  constructor() {
    void this.approvals.refreshPendingCount();
    void this.notifications.refreshLatest();
    const onKeydown = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        this.openPalette();
      }
      if (event.key === 'Escape') this.paletteOpen.set(false);
    };
    this.document.addEventListener('keydown', onKeydown);
    this.destroyRef.onDestroy(() => this.document.removeEventListener('keydown', onKeydown));
  }

  toggleCollapsed(): void { this.collapsed.update((value) => !value); }
  toggleTheme(): void { this.theme.toggle(); }
  setContext(event: Event): void { this.context.setContext((event.target as HTMLSelectElement).value); }
  logout(): void { this.auth.logout(); void this.router.navigate(['/login']); }

  openPalette(): void {
    const base = this.basePath();
    this.paletteActions.set([
      ...this.navItems().map((item) => ({ label: item.label, path: `${base}/${item.path}` })),
      { label: 'Theme', path: '' },
      { label: 'Log out', path: '' },
    ]);
    this.paletteOpen.set(true);
  }

  runPaletteAction(action: { label: string; path: string }): void {
    this.paletteOpen.set(false);
    if (action.label === 'Theme') this.toggleTheme();
    else if (action.label === 'Log out') this.logout();
    else if (action.path) void this.router.navigateByUrl(action.path);
  }

  openMore(): void {
    this.moreOpen.set(true);
  }

  paletteResults(): { label: string; path: string }[] {
    const query = this.paletteQuery().trim().toLowerCase();
    return this.paletteActions().filter((action) => !query || action.label.toLowerCase().includes(query));
  }

  navPath(path: string): string { return `${this.basePath()}/${path}`; }
  brandPath(): string { return this.navPath(this.role() === 'tenant' ? 'home' : 'dashboard'); }
}
