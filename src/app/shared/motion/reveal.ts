import { Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { MotionStore } from '../../core/motion/motion-store';

/**
 * Shows an element one time, when the person scrolls to it:
 *   <h2 appReveal="up" [revealDelay]="0.2">
 */
@Directive({ selector: '[appReveal]' })
export class Reveal {
  /** "up", or empty when the element has its own movement for .shown */
  readonly appReveal = input<'up' | ''>('');
  /** Seconds to wait */
  readonly revealDelay = input(0);

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(MotionStore);
    let observer: IntersectionObserver | undefined;

    afterNextRender(() => {
      if (motion.isCalm()) return;
      element.classList.add('reveal');
      if (this.appReveal()) element.classList.add(this.appReveal());
      element.style.setProperty('--delay', `${this.revealDelay()}s`);

      observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          element.classList.add('shown');
          observer?.disconnect();
        },
        { rootMargin: '0px 0px -14% 0px' },
      );
      observer.observe(element);
    });
  }
}
