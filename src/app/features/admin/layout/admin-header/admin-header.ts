import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { toApiError } from '../../../../core/api/api-error';
import { AuthStore } from '../../../../core/auth/auth-store';
import { ToastStore } from '../../../../core/toast/toast-store';
import { ConfirmDialog } from '../../../../shared/ui/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-admin-header',
  imports: [ConfirmDialog, RouterLink, RouterLinkActive],
  styleUrl: './admin-header.css',
  template: `
    <header>
      <nav aria-label="Admin">
        <b>Mini Shop admin</b>
        <a routerLink="/admin/products" routerLinkActive="active" ariaCurrentWhenActive="page"
          >Products</a
        >
        <a routerLink="/admin/categories" routerLinkActive="active" ariaCurrentWhenActive="page"
          >Categories</a
        >
        <a routerLink="/admin/orders" routerLinkActive="active" ariaCurrentWhenActive="page"
          >Orders</a
        >
        <span class="space"></span>
        <a routerLink="/">View shop</a>
        <button type="button" (click)="logoutDialog.open()">Log out</button>
      </nav>
    </header>

    <app-confirm-dialog
      #logoutDialog
      title="Log out?"
      text="You need to log in again to manage the shop."
      yesText="Log out"
      noText="Stay logged in"
      (confirmed)="logout()"
    />
  `,
})
export class AdminHeader {
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastStore);

  protected async logout() {
    try {
      await this.auth.logout();
      await this.router.navigateByUrl('/login');
    } catch (error) {
      this.toast.show(toApiError(error).detail);
    }
  }
}
