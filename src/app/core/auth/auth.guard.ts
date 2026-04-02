import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import Keycloak from 'keycloak-js';
import { AuthService } from './auth.service';
import { UserRole } from '../models/common.model';

export const authGuard: CanActivateFn = async () => {
  const keycloak = inject(Keycloak);

  if (keycloak.authenticated) {
    return true;
  }

  await keycloak.login({ redirectUri: window.location.href });
  return false;
};

export function roleGuard(requiredRole: UserRole): CanActivateFn {
  return () => {
    const authService = inject(AuthService);
    const router = inject(Router);

    if (authService.userRole() === requiredRole) {
      return true;
    }

    return router.createUrlTree(['/']);
  };
}
