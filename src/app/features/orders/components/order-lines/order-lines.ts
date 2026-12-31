import { CurrencyPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Order } from '../../order';

/** The products of one order and the total. The customer and the admin both see it. */
@Component({
  selector: 'app-order-lines',
  imports: [CurrencyPipe],
  styles: ':host { display: grid; gap: 12px; }',
  template: `
    @for (item of order().items; track item.productId) {
      <div class="line">
        <span>{{ item.productName }} × {{ item.quantity }}</span>
        <span>{{ item.unitPrice * item.quantity | currency }}</span>
      </div>
    }
    <hr />
    <div class="line total">
      <span>Total</span>
      <span>{{ order().total | currency }}</span>
    </div>
  `,
})
export class OrderLines {
  readonly order = input.required<Order>();
}
