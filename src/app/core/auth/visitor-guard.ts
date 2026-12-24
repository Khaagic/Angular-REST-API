import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from './auth-store';

/** Someone who is logged in does not need Log in or Register. */
export const visitorGuard: CanActivateFn = () => {
  const auth = inject(AuthStore);
  if (!auth.user()) return true;
  return inject(Router).createUrlTree([auth.isAdmin() ? '/admin/products' : '/products']);
};
