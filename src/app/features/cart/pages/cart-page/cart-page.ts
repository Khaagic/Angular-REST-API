import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { cartDetails } from '../../cart-details';
import { CartItemRow } from '../../components/cart-item/cart-item';
import { CartStore } from '../../cart-store';

@Component({
  selector: 'app-cart-page',
  imports: [AsyncState, CartItemRow, CurrencyPipe, RouterLink],
  styleUrl: './cart-page.css',
  templateUrl: './cart-page.html',
})
export class CartPage {
  protected readonly cart = inject(CartStore);
  protected readonly details = cartDetails();
}
