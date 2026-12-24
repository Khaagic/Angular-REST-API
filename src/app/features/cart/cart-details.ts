import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, signal, untracked } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, map, of, tap, throwError } from 'rxjs';
import { Product } from '../products/product';
import { ProductApi } from '../products/product-api';
import { CartStore } from './cart-store';

export interface CartItem {
  productId: number;
  quantity: number;
  /** null: the shop does not sell it any more */
  product: Product | null;
  /** We made the number smaller, because there is less stock now. */
  lowered: boolean;
}

/**
 * The cart with fresh names, prices and stock from the API.
 * The cart page and the checkout page both use it. Call it in a field of the component.
 */
export function cartDetails() {
  const api = inject(ProductApi);
  const cart = inject(CartStore);
  const lowered = signal<ReadonlySet<number>>(new Set());

  const products = rxResource({
    stream: () => {
      const ids = untracked(cart.lines).map((line) => line.productId);
      if (ids.length === 0) return of(new Map<number, Product | null>());
      return forkJoin(ids.map((id) => findOrNull(id))).pipe(
        map((found) => new Map(ids.map((id, i) => [id, found[i]]))),
        tap(lowerToStock),
      );
    },
  });

  /** A hidden product gives 404. It is not an error here. */
  function findOrNull(id: number) {
    return api
      .findProduct(id)
      .pipe(
        catchError((error: unknown) =>
          error instanceof HttpErrorResponse && error.status === 404
            ? of(null)
            : throwError(() => error),
        ),
      );
  }

  function lowerToStock(found: Map<number, Product | null>) {
    const changed = new Set<number>();
    for (const { productId, quantity } of untracked(cart.lines)) {
      const stock = found.get(productId)?.stock ?? 0;
      if (stock > 0 && quantity > stock) {
        cart.setQuantity(productId, stock);
        changed.add(productId);
      }
    }
    lowered.set(changed);
  }

  const items = computed<CartItem[]>(() => {
    if (!products.hasValue()) return [];
    const found = products.value();
    return cart.lines().map((line) => ({
      ...line,
      product: found.get(line.productId) ?? null,
      lowered: lowered().has(line.productId),
    }));
  });

  return {
    items,
    /** Only the products that the person can buy now */
    total: computed(() =>
      items()
        .filter((item) => item.product && item.product.stock > 0)
        .reduce((sum, item) => sum + item.product!.price * item.quantity, 0),
    ),
    /** Every product can be bought now. */
    ready: computed(
      () => items().length > 0 && items().every((item) => item.product && item.product.stock > 0),
    ),
    wasLowered: computed(() => lowered().size > 0),
    loading: computed(() => products.isLoading()),
    error: products.error,
    reload: () => products.reload(),
  };
}
