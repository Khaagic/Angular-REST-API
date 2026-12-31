import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, computed, inject, input, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AddToCart } from '../../../cart/add-to-cart';
import { Product } from '../../product';
import { ProductApi } from '../../product-api';
import { ProductPicture } from '../product-picture/product-picture';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe, RouterLink, ProductPicture],
  styleUrl: './product-card.css',
  templateUrl: './product-card.html',
})
export class ProductCard {
  readonly product = input.required<Product>();

  private readonly addToCart = inject(AddToCart);
  protected readonly api = inject(ProductApi);
  private readonly picture = viewChild.required('picture', { read: ElementRef });

  /** The clicked picture has a name, so the browser can grow it into the product page. */
  protected readonly transitionName = computed(() =>
    this.api.clicked()?.id === this.product().id ? 'product-picture' : null,
  );

  protected add() {
    this.addToCart.add(this.product(), 1, this.picture().nativeElement);
  }
}
