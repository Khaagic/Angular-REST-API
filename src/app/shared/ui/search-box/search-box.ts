import { Component, DestroyRef, inject, input, output } from '@angular/core';

/** Sends the text 300 ms after the last key, so we don't call the API for every letter. */
@Component({
  selector: 'app-search-box',
  styles: ':host { display: block; width: 100%; max-width: 360px; }',
  template: `
    <input
      #box
      class="input"
      type="search"
      [value]="value()"
      [placeholder]="label()"
      [attr.aria-label]="label()"
      (input)="later(box.value)"
    />
  `,
})
export class SearchBox {
  readonly label = input.required<string>();
  readonly value = input('');
  readonly search = output<string>();

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected later(text: string) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.search.emit(text.trim()), 300);
  }
}
