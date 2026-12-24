import { Component, computed, input, output } from '@angular/core';

/** Page numbers under a list. It shows nothing when there is only one page. */
@Component({
  selector: 'app-pagination',
  styleUrl: './pagination.css',
  templateUrl: './pagination.html',
})
export class Pagination {
  /** The first page is 1 here. */
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();

  /** At most 5 numbers, with the open page in the middle. */
  protected readonly numbers = computed(() => {
    const total = this.totalPages();
    const count = Math.min(5, total);
    const first = Math.max(1, Math.min(this.page() - 2, total - count + 1));
    return Array.from({ length: count }, (_, i) => first + i);
  });
}
