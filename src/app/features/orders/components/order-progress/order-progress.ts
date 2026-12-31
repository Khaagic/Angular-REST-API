import { Component, computed, input } from '@angular/core';
import { ORDER_STATUS_NAMES, ORDER_STEPS, OrderStatus } from '../../order';

/** The 4 steps of an order. */
@Component({
  selector: 'app-order-progress',
  styleUrl: './order-progress.css',
  template: `
    <ol>
      @for (step of steps; track step) {
        <li
          [class.done]="$index <= current()"
          [style.--i]="$index"
          [attr.aria-current]="$index === current() ? 'step' : null"
        >
          @if ($index <= current()) {
            <span aria-hidden="true">✓</span>
          }
          {{ names[step] }}
        </li>
      }
    </ol>
  `,
})
export class OrderProgress {
  readonly status = input.required<OrderStatus>();
  protected readonly steps = ORDER_STEPS;
  protected readonly names = ORDER_STATUS_NAMES;
  protected readonly current = computed(() => ORDER_STEPS.indexOf(this.status()));
}
