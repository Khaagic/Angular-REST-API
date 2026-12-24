import { DestroyRef, Directive, ElementRef, afterNextRender, inject } from '@angular/core';

/** Stops the movement inside an element while it is not on the screen. */
@Directive({ selector: '[appPauseOffScreen]' })
export class PauseOffScreen {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const observer = new IntersectionObserver(([entry]) =>
        element.classList.toggle('off-screen', !entry.isIntersecting),
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
