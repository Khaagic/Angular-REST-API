import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from './auth-store';

/** The backend also checks this. The guard only keeps the wrong person from opening the page. */
export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  if (auth.isAdmin()) return true;
  if (auth.isCustomer()) return router.createUrlTree(['/products']);
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
