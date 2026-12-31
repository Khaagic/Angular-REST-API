import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { keepLast } from '../../../../core/api/keep-last';
import { toPageNumber } from '../../../../core/api/page';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { Pagination } from '../../../../shared/ui/pagination/pagination';
import { SearchBox } from '../../../../shared/ui/search-box/search-box';
import { ProductApi } from '../../product-api';
import { ProductCard } from '../../components/product-card/product-card';

@Component({
  selector: 'app-products-page',
  imports: [AsyncState, Pagination, ProductCard, SearchBox],
  styleUrl: './products-page.css',
  templateUrl: './products-page.html',
})
export class ProductsPage {
  // These come from the URL: /products?search=krama&categoryId=2&page=1
  readonly search = input<string>();
  readonly categoryId = input<string>();
  readonly page = input(1, { transform: toPageNumber });

  private readonly api = inject(ProductApi);
  private readonly router = inject(Router);

  protected readonly categories = this.api.categories();
  
  protected readonly products = this.api.products(() => ({
    search: this.search(),
    categoryId: this.categoryId(),
    page: this.page(),
  }));
  protected readonly result = keepLast(this.products);

  protected readonly categoryButtons = computed(() => [
    { id: undefined, name: 'All' },
    ...(this.categories.hasValue()
      ? this.categories.value().map((c) => ({ id: `${c.id}`, name: c.name }))
      : []),
  ]);

  protected reload() {
    this.products.reload();
    if (this.categories.error()) this.categories.reload();
  }

  /** Changes the URL. The URL changes the inputs, and the inputs load the products. */
  protected show(change: {
    search?: string | null;
    categoryId?: string | null;
    page?: number | null;
  }) {
    this.router.navigate(['/products'], {
      queryParams: { page: null, ...change },
      queryParamsHandling: 'merge',
      // Typing a word should not make many steps for the Back button.
      replaceUrl: 'search' in change,
    });
  }
}
