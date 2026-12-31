import { CurrencyPipe } from '@angular/common';
import { Component, ElementRef, computed, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PauseOffScreen } from '../../../../shared/motion/pause-off-screen';
import { AddToCart } from '../../../cart/add-to-cart';
import { Product } from '../../../products/product';
import { ProductPicture } from '../../../products/components/product-picture/product-picture';

/** Tabs with the newest products. The thin line on a tab is the clock: when it is full, the next tab opens. */
@Component({
  selector: 'app-new-products',
  imports: [CurrencyPipe, PauseOffScreen, ProductPicture, RouterLink],
  styleUrl: './new-products.css',
  templateUrl: './new-products.html',
})
export class NewProducts {
  readonly products = input.required<Product[]>();

  private readonly addToCart = inject(AddToCart);
  private readonly picture = viewChild<ElementRef<HTMLElement>>('picture');
  private readonly tabs = viewChild<ElementRef<HTMLElement>>('tabs');

  protected readonly selected = signal(0);
  protected readonly product = computed(
    () => this.products()[this.selected()] ?? this.products()[0],
  );

  protected next(step = 1) {
    const count = this.products().length;
    this.selected.update((index) => (index + step + count) % count);
  }

  /** The arrow keys move between the tabs. */
  protected useArrows(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    this.next(step);
    this.tabs()?.nativeElement.querySelectorAll('button')[this.selected()]?.focus();
  }

  protected add() {
    this.addToCart.add(this.product(), 1, this.picture()?.nativeElement);
  }
}
