import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';

import { ApiResponse } from '@core/http';
import { Session, User } from '@core/models';

export const SESSION_STORAGE_KEY = 'pgm.v2.session';

interface StoredSession extends Session {
  token: string;
  user: User;
}

interface LoginResponse {
  token: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  readonly user = signal<User | null>(null);
  readonly isAuthenticated = signal(false);

  constructor() {
    this.restore();
  }

  login(email: string, password: string): Observable<User> {
    return this.http.post<ApiResponse<LoginResponse>>('/api/v1/auth/login', { email, password }).pipe(
      tap((response) => {
        this.setSession(response.data);
      }),
      map((response) => response.data.user),
    );
  }

  logout(): void {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    this.user.set(null);
    this.isAuthenticated.set(false);
  }

  token(): string | null {
    const stored = this.readSession();
    return stored?.token ?? null;
  }

  roleHome(user = this.user()): string {
    if (user?.role === 'admin') return '/admin/dashboard';
    if (user?.role === 'manager') return '/manager/dashboard';
    if (user?.role === 'tenant') return '/tenant/home';
    return '/login';
  }

  private setSession(response: LoginResponse): void {
    const session: StoredSession = { userId: response.user.id, issuedAt: new Date().toISOString(), token: response.token, user: response.user };
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    this.user.set(response.user);
    this.isAuthenticated.set(true);
  }

  private restore(): void {
    const session = this.readSession();
    if (!session) {
      this.logout();
      return;
    }
    this.user.set(session.user);
    this.isAuthenticated.set(true);
  }

  private readSession(): StoredSession | null {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!isStoredSession(parsed)) throw new Error('Malformed session');
      return parsed;
    } catch {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  }
}

function isStoredSession(value: unknown): value is StoredSession {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Record<string, unknown>;
  const user = record['user'];
  if (typeof record['token'] !== 'string' || typeof record['userId'] !== 'string' || typeof record['issuedAt'] !== 'string') return false;
  if (typeof user !== 'object' || user === null) return false;
  const userRecord = user as Record<string, unknown>;
  return typeof userRecord['id'] === 'string' && typeof userRecord['email'] === 'string' && typeof userRecord['name'] === 'string' && ['admin', 'manager', 'tenant'].includes(String(userRecord['role']));
}
