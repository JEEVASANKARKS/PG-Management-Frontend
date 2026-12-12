import { Injectable, computed, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info' | 'warning';
export interface Toast { id: number; type: ToastType; message: string; actionLabel?: string; action?: () => void; }

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  private readonly state = signal<Toast[]>([]);
  readonly toasts = computed(() => this.state());
  show(message: string, type: ToastType = 'info', actionLabel?: string, action?: () => void): number { const id = ++this.nextId; this.state.update((toasts) => [...toasts, { id, type, message, actionLabel, action }]); setTimeout(() => this.dismiss(id), 5000); return id; }
  success(message: string): number { return this.show(message, 'success'); }
  error(message: string): number { return this.show(message, 'error'); }
  info(message: string): number { return this.show(message, 'info'); }
  warning(message: string): number { return this.show(message, 'warning'); }
  dismiss(id: number): void { this.state.update((toasts) => toasts.filter((toast) => toast.id !== id)); }
  runAction(toast: Toast): void { toast.action?.(); this.dismiss(toast.id); }
}
