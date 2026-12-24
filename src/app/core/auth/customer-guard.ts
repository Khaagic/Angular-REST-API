import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from './auth-store';

/** Checkout and My orders are only for customers. */
export const customerGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  if (auth.isCustomer()) return true;
  if (auth.isAdmin()) return router.createUrlTree(['/admin/products']);
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
