import { Injectable, computed, inject, signal } from '@angular/core';
import { PgMockStateService, PortalRole } from '../pg-mock-state.service';

export interface AuthSession {
  email: string;
  role: PortalRole;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly state = inject(PgMockStateService);
  private readonly sessionState = signal<AuthSession | null>(this.readSession());
  readonly session = this.sessionState.asReadonly();
  readonly role = computed(() => this.sessionState()?.role ?? null);
  readonly isAuthenticated = computed(() => this.sessionState() !== null);

  signIn(email: string, role: PortalRole): void {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      throw new Error('An email address is required to sign in.');
    }
    const session = { email: normalizedEmail, role };
    sessionStorage.setItem('pg-management-session', JSON.stringify(session));
    this.sessionState.set(session);
  }

  signOut(): void {
    sessionStorage.removeItem('pg-management-session');
    this.sessionState.set(null);
  }

  canAccess(role: PortalRole): boolean {
    const currentRole = this.role();
    if (role === 'Manager' && !this.state.features().enableManagers) return false;
    return currentRole === role || (role === 'Tenant' && currentRole === 'Manager');
  }

  landingRoute(): string {
    const role = this.role();
    return role === 'Admin' ? '/admin' : role === 'Manager' ? (this.state.features().enableManagers ? '/manager' : '/tenant') : role === 'Tenant' ? '/tenant' : '/login';
  }

  private readSession(): AuthSession | null {
    const value = sessionStorage.getItem('pg-management-session');
    if (!value) return null;
    try {
      const session = JSON.parse(value) as Partial<AuthSession>;
      if (typeof session.email !== 'string' || !['Admin', 'Manager', 'Tenant'].includes(session.role ?? '')) {
        sessionStorage.removeItem('pg-management-session');
        return null;
      }
      return { email: session.email, role: session.role as PortalRole };
    } catch (error) {
      sessionStorage.removeItem('pg-management-session');
      console.error('Unable to restore the saved sign-in session.', error);
      return null;
    }
  }
}
