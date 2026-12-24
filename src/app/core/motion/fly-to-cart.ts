import { Service, inject } from '@angular/core';
import { MotionStore } from './motion-store';

/** A copy of the product picture flies to the cart in the header. */
@Service()
export class FlyToCart {
  private readonly motion = inject(MotionStore);

  fly(picture: Element | null | undefined) {
    const cart = document.querySelector('[data-cart-count]');
    if (!picture || !cart || this.motion.isCalm() || !picture.animate) return;

    const from = picture.getBoundingClientRect();
    const to = cart.getBoundingClientRect();
    const width = Math.min(from.width, 120);
    const height = width;
    const left = from.left + from.width / 2 - width / 2;
    const top = from.top + from.height / 2 - height / 2;

    // Two boxes make a smooth curve: the outer one moves sideways, the inner one moves up.
    const outer = document.createElement('div');
    outer.className = 'flying';
    outer.style.cssText = `left:${left}px; top:${top}px`;
    const inner = document.createElement('div');
    inner.style.cssText = `width:${width}px; height:${height}px; border-radius:4px; overflow:hidden; will-change:transform`;
    inner.append(picture.cloneNode(true));
    outer.append(inner);
    document.body.append(outer);

    const x = to.left + to.width / 2 - left - width / 2;
    const y = Math.max(to.top, 10) + to.height / 2 - top - height / 2;
    const time = { duration: 850, fill: 'forwards' as const };

    outer.animate([{ transform: 'none' }, { transform: `translate3d(${x}px, 0, 0)` }], {
      ...time,
      easing: 'cubic-bezier(.45,.05,.75,.6)',
    });
    inner.animate(
      [
        { transform: 'scale(1)' },
        { transform: `translate3d(0, ${y}px, 0) scale(.15)`, opacity: 0.2 },
      ],
      {
        ...time,
        easing: 'cubic-bezier(.3,.5,.4,1)',
      },
    ).onfinish = () => outer.remove();
  }
}
