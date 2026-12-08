import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.isLoggedIn()) return true;

  return inject(Router).createUrlTree(['/login']);
};

export function roleGuard(...roles: string[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    if (!auth.isLoggedIn()) return router.createUrlTree(['/login']);
    if (auth.hasRole(...roles)) return true;

    return router.createUrlTree([auth.user()?.role === 'Admin' ? '/admin' : '/home']);
  };
}

export const organizerGuard = roleGuard('Organizer', 'Admin');
export const adminGuard = roleGuard('Admin');
