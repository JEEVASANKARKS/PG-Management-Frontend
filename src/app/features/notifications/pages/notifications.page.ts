import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '@core/auth';
import { Notification } from '@core/models';
import { TplListPageComponent } from '@shared/templates';
import { UiButtonComponent, UiDataTableColumn, UiDataTableComponent, UiPaginationComponent } from '@shared/ui';
import { NotificationsStore } from '../store/notifications.store';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-notifications-page',
  imports: [TplListPageComponent, UiButtonComponent, UiDataTableComponent, UiPaginationComponent],
  templateUrl: './notifications.page.html',
  styleUrl: './notifications.page.css',
})
export class NotificationsPageComponent {
  readonly store = inject(NotificationsStore);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly columns: UiDataTableColumn<Notification>[] = [
    { key: 'title', label: 'Notification', sortable: true },
    { key: 'type', label: 'Type' },
    { key: 'createdAt', label: 'Created', sortable: true },
  ];

  constructor() { void this.store.load(); }

  filterUnread(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.store.setFilter('unread', checked ? 'true' : '');
  }

  filterType(event: Event): void {
    this.store.setFilter('type', (event.target as HTMLSelectElement).value);
  }

  setPage(page: number): void { this.store.setPage(page); }
  markAll(): void { void this.store.markAllRead(); }

  open(notification: Notification): void {
    void this.store.markRead(notification.id);
    const role = this.auth.user()?.role;
    const base = role === 'admin' ? '/admin' : role === 'manager' ? '/manager' : '/tenant';
    const kind = notification.entityRef.kind;
    const id = notification.entityRef.id;
    if (kind === 'bill') void this.router.navigate([`${base}/billing`]);
    else if (kind === 'complaint') void this.router.navigate([`${base}/complaints/${id}`]);
    else if (kind === 'property') void this.router.navigate([`${base}/properties/${id}`]);
    else if (kind === 'change_request') void this.router.navigate([role === 'admin' ? '/admin/approvals' : '/manager/requests']);
    else if (kind === 'tenant') void this.router.navigate([`${base}/tenants/${id}`]);
    else void this.router.navigate([base]);
  }
}
