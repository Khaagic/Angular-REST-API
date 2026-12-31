import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { keepLast } from '../../../../core/api/keep-last';
import { toPageNumber } from '../../../../core/api/page';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { Pagination } from '../../../../shared/ui/pagination/pagination';
import { StatusBadge } from '../../../../shared/ui/status-badge/status-badge';
import { OrderApi } from '../../order-api';

@Component({
  selector: 'app-orders-page',
  imports: [AsyncState, CurrencyPipe, DatePipe, Pagination, RouterLink, StatusBadge],
  templateUrl: './orders-page.html',
})
export class OrdersPage {
  readonly page = input(1, { transform: toPageNumber });

  private readonly router = inject(Router);
  protected readonly orders = inject(OrderApi).orders(this.page);
  protected readonly result = keepLast(this.orders);

  protected show(page: number) {
    this.router.navigate(['/orders'], { queryParams: { page } });
  }
}
