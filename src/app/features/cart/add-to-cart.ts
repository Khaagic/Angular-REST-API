import { Service, inject } from '@angular/core';
import { FlyToCart } from '../../core/motion/fly-to-cart';
import { ToastStore } from '../../core/toast/toast-store';
import { Product } from '../products/product';
import { CartStore } from './cart-store';

/** What happens after a click on "Add": the cart, the flying picture and the message. */
@Service()
export class AddToCart {
  private readonly cart = inject(CartStore);
  private readonly flyToCart = inject(FlyToCart);
  private readonly toast = inject(ToastStore);

  add(product: Product, quantity: number, picture?: Element) {
    const before = this.cart.quantityOf(product.id);
    const after = Math.min(product.stock, before + quantity);

    if (after <= before) {
      this.toast.show('No more in stock');
      return;
    }
    this.cart.setQuantity(product.id, after);
    this.flyToCart.fly(picture);
    this.toast.show(`${product.name} is in your cart`);
  }
}
