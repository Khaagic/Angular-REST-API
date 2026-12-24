import { HttpClient, httpResource } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { API_URL } from '../../core/api/api-url';
import { Page } from '../../core/api/page';
import { Order, OrderStatus } from '../orders/order';
import { Category, Product } from '../products/product';

export interface ProductRequest {
  categoryId: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  /** Always send it. Without it, the backend removes the picture. */
  imageUrl: string;
  active: boolean;
}

@Service()
export class AdminApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/admin`;

  products(page: () => number) {
    return httpResource<Page<Product>>(() => ({
      url: `${this.url}/products`,
      params: { page: page() - 1 },
    }));
  }

  /** No id means a new product, so there is nothing to load. */
  product(id: () => string | undefined) {
    return httpResource<Product>(() =>
      id() ? `${this.url}/products/${encodeURIComponent(id()!)}` : undefined,
    );
  }

  saveProduct(id: string | undefined, request: ProductRequest) {
    return id
      ? this.http.put<Product>(`${this.url}/products/${id}`, request)
      : this.http.post<Product>(`${this.url}/products`, request);
  }

  saveCategory(id: number | undefined, name: string) {
    return id
      ? this.http.put<Category>(`${this.url}/categories/${id}`, { name })
      : this.http.post<Category>(`${this.url}/categories`, { name });
  }

  orders(status: () => OrderStatus | undefined, page: () => number) {
    return httpResource<Page<Order>>(() => ({
      url: `${this.url}/orders`,
      params: { ...(status() ? { status: status()! } : {}), page: page() - 1 },
    }));
  }

  changeStatus(id: number, status: OrderStatus) {
    return this.http.patch<Order>(`${this.url}/orders/${id}/status`, { status });
  }
}
