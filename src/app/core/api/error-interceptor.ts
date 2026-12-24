import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStore } from '../auth/auth-store';

/** When the login has ended (401), open the Log in page and come back after. */
export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  return next(request).pipe(
    catchError((error: unknown) => {
      // /auth/me and /auth/login answer 401 for a normal visitor, so we leave them alone.
      const loginEnded =
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !request.url.includes('/auth/');

      if (loginEnded) {
        auth.forget();
        router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
      }
      return throwError(() => error);
    }),
  );
};
