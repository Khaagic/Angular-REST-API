import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartStore } from '../../../features/cart/cart-store';
import { ConfirmDialog } from '../../../shared/ui/confirm-dialog/confirm-dialog';
import { toApiError } from '../../api/api-error';
import { AuthStore } from '../../auth/auth-store';
import { MotionStore } from '../../motion/motion-store';
import { ToastStore } from '../../toast/toast-store';

@Component({
  selector: 'app-header',
  imports: [ConfirmDialog, RouterLink, RouterLinkActive],
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header {
  protected readonly auth = inject(AuthStore);
  protected readonly cart = inject(CartStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastStore);
  private readonly motion = inject(MotionStore);
  private readonly count = viewChild.required<ElementRef<HTMLElement>>('count');
  private lastCount = this.cart.count();

  constructor() {
    // The number grows a little when it changes.
    effect(() => {
      const count = this.cart.count();
      if (count === this.lastCount) return;
      this.lastCount = count;
      if (this.motion.isCalm()) return;
      this.count().nativeElement.animate([{}, { transform: 'scale(1.25)', offset: 0.4 }, {}], {
        duration: 400,
        easing: 'ease',
      });
    });
  }

  protected async logout() {
    try {
      await this.auth.logout();
      await this.router.navigateByUrl('/');
      this.toast.show('You are logged out');
    } catch (error) {
      this.toast.show(toApiError(error).detail);
    }
  }
}
