import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';

import { FeatureKey } from '@core/models';
import { AuthService } from '@core/auth';
import { FeatureAccessService } from './feature-access.service';

export const featureGuard: CanActivateFn = (route) => {
  const features = inject(FeatureAccessService);
  const router = inject(Router);
  const auth = inject(AuthService);
  const feature = route.data['feature'] as FeatureKey | undefined;
  return !feature || features.isEnabledInContext(feature) ? true : router.parseUrl(auth.roleHome());
};
