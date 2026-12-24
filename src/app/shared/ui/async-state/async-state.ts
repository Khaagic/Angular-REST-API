import { Component, computed, input, output } from '@angular/core';
import { toApiError } from '../../../core/api/api-error';

/**
 * Shows an error with "Try again", or grey shapes while the data loads.
 * When there is data, it shows the content inside it.
 */
@Component({
  selector: 'app-async-state',
  styleUrl: './async-state.css',
  templateUrl: './async-state.html',
})
export class AsyncState {
  readonly loading = input(false);
  readonly error = input<unknown>();
  /** How many grey shapes to show. */
  readonly shapes = input(3);
  /** "cards" for a grid of products, "rows" for a list. */
  readonly look = input<'cards' | 'rows'>('rows');
  readonly retry = output<void>();

  protected readonly message = computed(() => toApiError(this.error()).detail);
  protected readonly shapeList = computed(() => Array.from({ length: this.shapes() }, (_, i) => i));
}
