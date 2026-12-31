import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { toApiError } from '../../../../core/api/api-error';
import { keepLast } from '../../../../core/api/keep-last';
import { toPageNumber } from '../../../../core/api/page';
import { ToastStore } from '../../../../core/toast/toast-store';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { ConfirmDialog } from '../../../../shared/ui/confirm-dialog/confirm-dialog';
import { Pagination } from '../../../../shared/ui/pagination/pagination';
import { StatusBadge } from '../../../../shared/ui/status-badge/status-badge';
import { ORDER_STATUS_NAMES, Order, OrderStatus } from '../../../orders/order';
import { OrderLines } from '../../../orders/components/order-lines/order-lines';
import { AdminApi } from '../../admin-api';

/** The button for the next step of an order. */
const NEXT_STEP: Partial<Record<OrderStatus, { status: OrderStatus; button: string }>> = {
  PENDING: { status: 'CONFIRMED', button: 'Confirm' },
  CONFIRMED: { status: 'SHIPPED', button: 'Ship' },
  SHIPPED: { status: 'DELIVERED', button: 'Mark delivered' },
};
const CAN_CANCEL: OrderStatus[] = ['PENDING', 'CONFIRMED'];

function toStatus(value: unknown): OrderStatus | undefined {
  return typeof value === 'string' && value in ORDER_STATUS_NAMES
    ? (value as OrderStatus)
    : undefined;
}

@Component({
  selector: 'app-admin-orders-page',
  imports: [AsyncState, ConfirmDialog, CurrencyPipe, DatePipe, OrderLines, Pagination, StatusBadge],
  styleUrl: './admin-orders-page.css',
  templateUrl: './admin-orders-page.html',
})
export class AdminOrdersPage {
  // From the URL: /admin/orders?status=PENDING&page=1
  readonly status = input(undefined, { transform: toStatus });
  readonly page = input(1, { transform: toPageNumber });

  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastStore);
  private readonly dialog = viewChild.required(ConfirmDialog);

  protected readonly orders = this.api.orders(this.status, this.page);
  protected readonly result = keepLast(this.orders);
  protected readonly nextStep = NEXT_STEP;
  protected readonly canCancel = CAN_CANCEL;
  protected readonly filters = [
    { status: undefined, name: 'All' },
    ...Object.entries(ORDER_STATUS_NAMES).map(([status, name]) => ({
      status: status as OrderStatus,
      name,
    })),
  ];

  /** The order whose details are open */
  protected readonly openId = signal<number | null>(null);
  /** The order that is changing now. Its buttons are off, so a double click does nothing. */
  protected readonly busyId = signal<number | null>(null);
  private readonly toCancel = signal<Order | null>(null);
  protected readonly cancelTitle = computed(() => `Cancel order ${this.toCancel()?.id ?? ''}?`);

  protected show(change: { status?: OrderStatus | null; page?: number }) {
    this.router.navigate(['/admin/orders'], {
      queryParams: { page: null, ...change },
      queryParamsHandling: 'merge',
    });
  }

  protected askCancel(order: Order) {
    this.toCancel.set(order);
    this.dialog().open();
  }

  protected cancel() {
    const order = this.toCancel();
    if (order) this.change(order, 'CANCELLED');
  }

  protected async change(order: Order, status: OrderStatus) {
    this.busyId.set(order.id);
    try {
      await firstValueFrom(this.api.changeStatus(order.id, status));
      this.toast.show(
        status === 'CANCELLED'
          ? `Order ${order.id} is cancelled. The stock went back.`
          : `Order ${order.id} is now ${ORDER_STATUS_NAMES[status].toLowerCase()}`,
      );
    } catch (error) {
      // For example, another admin changed the order first.
      this.toast.show(toApiError(error).detail);
    } finally {
      this.busyId.set(null);
      this.orders.reload();
    }
  }
}
