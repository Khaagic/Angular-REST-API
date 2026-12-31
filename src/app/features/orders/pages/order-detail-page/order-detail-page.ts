import { DatePipe } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { StatusBadge } from '../../../../shared/ui/status-badge/status-badge';
import { OrderApi } from '../../order-api';
import { OrderLines } from '../../components/order-lines/order-lines';
import { OrderProgress } from '../../components/order-progress/order-progress';

@Component({
  selector: 'app-order-detail-page',
  imports: [AsyncState, DatePipe, OrderLines, OrderProgress, RouterLink, StatusBadge],
  styles: '.order { display: grid; gap: 24px; }',
  templateUrl: './order-detail-page.html',
})
export class OrderDetailPage {
  /** From the URL: /orders/1001 */
  readonly id = input.required<string>();

  protected readonly order = inject(OrderApi).order(this.id);
  protected readonly notFound = computed(() => [400, 404].includes(this.order.statusCode() ?? 0));
}
