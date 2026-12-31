import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Reveal } from '../../../../shared/motion/reveal';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { ProductApi } from '../../../products/product-api';
import { CategoryCard } from '../../components/category-card/category-card';
import { Hero } from '../../components/hero/hero';
import { HowToOrder } from '../../components/how-to-order/how-to-order';
import { NewProducts } from '../../components/new-products/new-products';

@Component({
  selector: 'app-home-page',
  imports: [AsyncState, CategoryCard, Hero, HowToOrder, NewProducts, Reveal, RouterLink],
  styleUrl: './home-page.css',
  templateUrl: './home-page.html',
})
export class HomePage {
  private readonly api = inject(ProductApi);

  protected readonly categories = this.api.categories();
  /** An empty category has nothing to buy, so we don't show it here. */
  protected readonly withProducts = computed(() =>
    this.categories.hasValue()
      ? this.categories.value().filter((category) => category.productCount > 0)
      : [],
  );
  /** The 12 newest products */
  protected readonly products = this.api.products(() => ({ size: 12 }));

  /** The 4 newest products that people can buy now */
  protected readonly newInShop = computed(() =>
    this.products.hasValue()
      ? this.products
          .value()
          .items.filter((product) => product.stock > 0)
          .slice(0, 4)
      : [],
  );
}
