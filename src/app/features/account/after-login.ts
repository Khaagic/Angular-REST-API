import { Service, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore } from '../../core/auth/auth-store';
import { ToastStore } from '../../core/toast/toast-store';

/** After login or register, opens the page that the person wanted. */
@Service()
export class AfterLogin {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastStore);

  async open(returnUrl?: string) {
    const isAdmin = this.auth.isAdmin();
    const wanted =
      returnUrl?.startsWith('/') && !returnUrl.startsWith('//') ? returnUrl : undefined;
    const allowed = wanted && wanted.startsWith('/admin') === isAdmin ? wanted : undefined;

    await this.router.navigateByUrl(allowed ?? (isAdmin ? '/admin/products' : '/products'), {
      replaceUrl: true,
    });
    this.toast.show(`You are logged in as ${this.auth.user()?.name}`);
  }
}
