import { HttpClient, httpResource } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { API_URL } from '../../core/api/api-url';
import { Page } from '../../core/api/page';
import { Category, Product } from './product';

export interface ProductQuery {
  search?: string;
  categoryId?: string | number;
  /** The first page is 1 */
  page?: number;
  size?: number;
}

@Service()
export class ProductApi {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  /** The product that the person clicked. The next page can show it before the API answers. */
  readonly clicked = signal<Product | null>(null);

  /** Loads the list again each time a signal inside query() changes. */
  products(query: () => ProductQuery) {
    return httpResource<Page<Product>>(() => {
      const { search = '', categoryId = '', page = 1, size = 12 } = query();
      return {
        url: `${this.apiUrl}/products`,
        params: { search, categoryId, page: page - 1, size },
      };
    });
  }

  product(id: () => string) {
    return httpResource<Product>(() => `${this.apiUrl}/products/${encodeURIComponent(id())}`);
  }

  categories() {
    return httpResource<Category[]>(() => `${this.apiUrl}/categories`);
  }

  findProduct(id: number) {
    return this.http.get<Product>(`${this.apiUrl}/products/${id}`);
  }
}
