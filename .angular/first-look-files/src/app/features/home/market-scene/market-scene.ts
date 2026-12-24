import { CurrencyPipe } from '@angular/common';
import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { MotionStore } from '../../../core/motion/motion-store';
import { PauseOffScreen } from '../../../shared/motion/pause-off-screen';
import { Remork } from '../../../shared/motion/remork/remork';
import { Reveal } from '../../../shared/motion/reveal';
import { WordTitle } from '../../../shared/motion/word-title';
import { Product } from '../../products/product';

/** Left and top corner of the 6 places on the shelves. */
const PLACES = [
  [689, 203],
  [843, 203],
  [996, 203],
  [689, 347],
  [843, 347],
  [996, 347],
];

/**
 * The first thing people see: a market stall with real products, day and night.
 * Each moving part is its own picture, so the browser moves it without painting again.
 */
@Component({
  selector: 'app-market-scene',
  imports: [CurrencyPipe, PauseOffScreen, Remork, Reveal, RouterLink, WordTitle],
  styleUrl: './market-scene.css',
  templateUrl: './market-scene.html',
})
export class MarketScene {
  readonly products = input.required<Product[]>();

  protected readonly motion = inject(MotionStore);
  protected readonly night = signal(false);
  protected readonly shelf = computed(() =>
    this.products()
      .slice(0, PLACES.length)
      .map((product, i) => ({ product, x: PLACES[i][0], y: PLACES[i][1] })),
  );

  private readonly sun = viewChild.required<ElementRef<HTMLElement>>('sun');
  private readonly clouds = viewChild.required<ElementRef<HTMLElement>>('clouds');
  private skyAim = 0;
  private skyNow = 0;
  private frame = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.frame));
  }

  /** The sky moves a little against the mouse. */
  protected moveSky(event: PointerEvent) {
    if (this.motion.isCalm()) return;
    this.skyAim = (event.clientX / innerWidth) * 2 - 1;
    if (!this.frame) this.frame = requestAnimationFrame(() => this.glide());
  }

  /** Each frame goes a small part of the way, so it stops softly. */
  private glide() {
    this.skyNow += (this.skyAim - this.skyNow) * 0.06;
    this.sun().nativeElement.style.transform = `translate3d(${-this.skyNow * 14}px, 0, 0)`;
    this.clouds().nativeElement.style.transform = `translate3d(${-this.skyNow * 30}px, 0, 0)`;
    const moving = Math.abs(this.skyAim - this.skyNow) > 0.002;
    this.frame = moving ? requestAnimationFrame(() => this.glide()) : 0;
  }
}
