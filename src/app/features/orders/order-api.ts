import { HttpClient, httpResource } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { API_URL } from '../../core/api/api-url';
import { Page } from '../../core/api/page';
import { CreateOrderRequest, Order } from './order';

@Service()
export class OrderApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/orders`;

  /** The orders of the customer who is logged in. */
  orders(page: () => number) {
    return httpResource<Page<Order>>(() => ({ url: this.url, params: { page: page() - 1 } }));
  }

  order(id: () => string) {
    return httpResource<Order>(() => `${this.url}/${encodeURIComponent(id())}`);
  }

  create(request: CreateOrderRequest) {
    return this.http.post<Order>(this.url, request);
  }
}
