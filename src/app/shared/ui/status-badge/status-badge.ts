import { Component, input } from '@angular/core';
import { ORDER_STATUS_NAMES, OrderStatus } from '../../../features/orders/order';

@Component({
  selector: 'app-status-badge',
  styleUrl: './status-badge.css',
  template: `<span [class]="status()">{{ names[status()] }}</span>`,
})
export class StatusBadge {
  readonly status = input.required<OrderStatus>();
  protected readonly names = ORDER_STATUS_NAMES;
}
