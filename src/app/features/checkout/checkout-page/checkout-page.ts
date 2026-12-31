import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  FormField as FormFieldDirective,
  FormRoot,
  TreeValidationResult,
  form,
  maxLength,
  pattern,
  required,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ToastStore } from '../../../core/toast/toast-store';
import { backendErrors, focusFirstError } from '../../../shared/forms/form-errors';
import { AsyncState } from '../../../shared/ui/async-state/async-state';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { cartDetails } from '../../cart/cart-details';
import { CartStore } from '../../cart/cart-store';
import { OrderApi } from '../../orders/order-api';

@Component({
  selector: 'app-checkout-page',
  imports: [AsyncState, CurrencyPipe, FormField, FormFieldDirective, FormRoot, RouterLink],
  styleUrl: './checkout-page.css',
  templateUrl: './checkout-page.html',
})
export class CheckoutPage {
  protected readonly cart = inject(CartStore);
  protected readonly details = cartDetails();
  private readonly orders = inject(OrderApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastStore);

  private readonly model = signal({ phone: '', address: '' });

  protected readonly form = form(
    this.model,
    (path) => {
      required(path.phone, { message: 'Write a phone number we can call.' });
      pattern(path.phone, /^\+?[0-9 ]{8,20}$/, { message: 'Write a phone number we can call.' });
      required(path.address, { message: 'Write your address.' });
      maxLength(path.address, 500, { message: 'Use 500 letters or fewer.' });
    },
    {
      submission: { action: () => this.placeOrder(), onInvalid: (field) => focusFirstError(field) },
    },
  );

  private async placeOrder(): Promise<TreeValidationResult> {
    // Only the selected products. The others stay in the cart.
    const items = this.details
      .selectedItems()
      .map(({ productId, quantity }) => ({ productId, quantity }));

    try {
      // We send no price. The backend calculates the total.
      const order = await firstValueFrom(this.orders.create({ ...this.model(), items }));
      this.cart.removeAll(items.map((item) => item.productId));
      await this.router.navigate(['/orders', order.id], { replaceUrl: true });
      this.toast.show('Your order is placed');
      return undefined;
    } catch (error) {
      return backendErrors(error, this.form);
    }
  }
}
