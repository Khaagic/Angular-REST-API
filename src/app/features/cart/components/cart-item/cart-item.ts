import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuantityInput } from '../../../../shared/ui/quantity-input/quantity-input';
import { ProductPicture } from '../../../products/components/product-picture/product-picture';
import { CartItem } from '../../cart-details';
import { CartStore } from '../../cart-store';

@Component({
  selector: 'app-cart-item',
  imports: [CurrencyPipe, ProductPicture, QuantityInput, RouterLink],
  styleUrl: './cart-item.css',
  templateUrl: './cart-item.html',
})
export class CartItemRow {
  readonly item = input.required<CartItem>();
  protected readonly cart = inject(CartStore);
}
