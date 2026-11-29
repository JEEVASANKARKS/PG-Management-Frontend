import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { PgFeature, PgMockStateService, PortalRole } from '../pg-mock-state.service';

export const requireRole = (role: PortalRole): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) return router.createUrlTree(['/login']);
  return auth.canAccess(role) ? true : router.createUrlTree([auth.landingRoute()]);
};

export const redirectSignedIn: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.isAuthenticated() ? inject(Router).createUrlTree([auth.landingRoute()]) : true;
};

export const requireFeature = (feature: PgFeature): CanActivateFn => () => {
  const state = inject(PgMockStateService);
  const router = inject(Router);
  return state.features()[feature] || router.createUrlTree(['/admin']);
};

export const requireManagerAccess: CanActivateFn = () => {
  const auth = inject(AuthService);
  const state = inject(PgMockStateService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) return router.createUrlTree(['/login']);
  if (!auth.canAccess('Manager')) return router.createUrlTree([auth.landingRoute()]);
  if (!state.features().enableManagers) return router.createUrlTree([auth.canAccess('Tenant') ? '/tenant' : '/login']);
  return true;
};
