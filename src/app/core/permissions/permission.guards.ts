import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

import { PermissionKey } from './permission.model';
import { PermissionService } from './permission.service';

export const permissionGuard: CanActivateFn = (route) => {
  const permissions = inject(PermissionService);
  const router = inject(Router);
  const permission = route.data['permission'];
  return typeof permission !== 'string' || permissions.can(permission as PermissionKey) ? true : router.parseUrl('/403');
};
