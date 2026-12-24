import { Component, input, model } from '@angular/core';

/** Buttons for one less and one more: <app-quantity-input [(value)]="quantity" [max]="9" /> */
@Component({
  selector: 'app-quantity-input',
  styleUrl: './quantity-input.css',
  template: `
    <button
      type="button"
      [disabled]="value() <= 1"
      (click)="value.set(value() - 1)"
      [attr.aria-label]="'One less ' + label()"
    >
      −
    </button>
    <b aria-live="polite">{{ value() }}</b>
    <button
      type="button"
      [disabled]="value() >= max()"
      (click)="value.set(value() + 1)"
      [attr.aria-label]="'One more ' + label()"
    >
      +
    </button>
  `,
})
export class QuantityInput {
  readonly value = model.required<number>();
  readonly max = input.required<number>();
  /** The product name, for screen readers. */
  readonly label = input('');
}
