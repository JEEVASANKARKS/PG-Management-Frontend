import { Injectable, inject } from '@angular/core';

import { AuthService } from '@core/auth';
import { PermissionKey, PERMISSIONS_BY_ROLE } from './permission.model';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private readonly auth = inject(AuthService);

  can(permission: PermissionKey, user = this.auth.user()): boolean {
    return user ? PERMISSIONS_BY_ROLE[user.role].includes(permission) : false;
  }

  canAny(permissions: readonly PermissionKey[], user = this.auth.user()): boolean {
    return permissions.some((permission) => this.can(permission, user));
  }

  accessibleProperties(user = this.auth.user()): readonly string[] | 'all' | 'own' {
    if (!user) return [];
    if (user.role === 'admin') return 'all';
    if (user.role === 'manager') return user.assignedPropertyIds ?? [];
    return user.tenantId ? 'own' : [];
  }
}
