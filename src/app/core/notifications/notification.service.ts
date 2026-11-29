import { Injectable, computed, signal } from '@angular/core';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly notificationState = signal<AppNotification[]>([
    { id: 'notice-1', title: 'Payment due soon', message: 'Your November rent invoice is due in 3 days.', createdAt: 'Today, 9:15 AM', read: false },
    { id: 'notice-2', title: 'Maintenance update', message: 'The Wi-Fi ticket has been assigned to your property team.', createdAt: 'Yesterday, 4:32 PM', read: false },
    { id: 'notice-3', title: 'Weekly menu published', message: 'This week’s meal plan is ready to view.', createdAt: 'Yesterday, 10:00 AM', read: true }
  ]);
  readonly notifications = this.notificationState.asReadonly();
  readonly unreadCount = computed(() => this.notificationState().filter((item) => !item.read).length);

  markRead(id: string): void {
    this.notificationState.update((items) => items.map((item) => item.id === id ? { ...item, read: true } : item));
  }

  markAllRead(): void {
    this.notificationState.update((items) => items.map((item) => ({ ...item, read: true })));
  }
}
