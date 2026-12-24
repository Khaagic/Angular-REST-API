import { Component, computed, input } from '@angular/core';
import { Reveal } from './reveal';

/** A title whose words come one by one: <h2 appWordTitle="How to order"></h2> */
@Component({
  selector: '[appWordTitle]',
  hostDirectives: [Reveal],
  host: { '[attr.aria-label]': 'text()' },
  styleUrl: './word-title.css',
  template: `
    @for (word of words(); track $index) {
      <span class="word" aria-hidden="true" [style.--i]="$index">{{ word }}</span>{{ ' ' }}
    }
  `,
})
export class WordTitle {
  readonly text = input.required<string>({ alias: 'appWordTitle' });
  protected readonly words = computed(() => this.text().split(' '));
}
