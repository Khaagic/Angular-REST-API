import { CurrencyPipe } from '@angular/common';
import {
  Component,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { QuantityInput } from '../../../../shared/ui/quantity-input/quantity-input';
import { AddToCart } from '../../../cart/add-to-cart';
import { CartStore } from '../../../cart/cart-store';
import { ProductApi } from '../../product-api';
import { ProductPicture } from '../../components/product-picture/product-picture';

@Component({
  selector: 'app-product-detail-page',
  imports: [AsyncState, CurrencyPipe, ProductPicture, QuantityInput, RouterLink],
  styleUrl: './product-detail-page.css',
  templateUrl: './product-detail-page.html',
})
export class ProductDetailPage {
  /** From the URL: /products/3 */
  readonly id = input.required<string>();

  private readonly api = inject(ProductApi);
  private readonly cart = inject(CartStore);
  private readonly addToCart = inject(AddToCart);
  private readonly picture = viewChild('picture', { read: ElementRef });

  protected readonly resource = this.api.product(this.id);

  /** The product from the API. Until it comes, the product that the person clicked. */
  protected readonly product = computed(() => {
    if (this.resource.hasValue()) return this.resource.value();
    const clicked = this.api.clicked();
    return clicked && `${clicked.id}` === this.id() && !this.resource.error() ? clicked : undefined;
  });

  protected readonly notFound = computed(() =>
    [400, 404].includes(this.resource.statusCode() ?? 0),
  );

  /** How many more the person can add. Products already in the cart count too. */
  protected readonly canAdd = computed(() => {
    const product = this.product();
    return product ? Math.max(0, product.stock - this.cart.quantityOf(product.id)) : 0;
  });

  /** Goes back to 1 when another product opens. */
  protected readonly quantity = linkedSignal({ source: this.id, computation: () => 1 });

  protected add() {
    const product = this.product();
    if (!product) return;
    this.addToCart.add(product, this.quantity(), this.picture()?.nativeElement);
    this.quantity.set(1);
  }
}
