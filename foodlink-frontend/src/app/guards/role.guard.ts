import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const expectedRole = route.data?.['role'] as UserRole;

  if (authService.isLoggedIn() && expectedRole && authService.hasRole(expectedRole)) {
    return true;
  }

  // Redirect to their appropriate dashboard or login
  const defaultRoute = authService.getDashboardRouteForUser();
  router.navigate([defaultRoute]);
  return false;
};
