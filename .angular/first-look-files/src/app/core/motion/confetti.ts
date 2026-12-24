import { Service, inject } from '@angular/core';
import { MotionStore } from './motion-store';

const COLORS = ['#1F5B45', '#F2B632', '#B42318', '#24497F', '#fff'];
const PIECES = 60;
const FRAMES = 20;

/** Small paper pieces that jump up and fall down after an order. */
@Service()
export class Confetti {
  private readonly motion = inject(MotionStore);

  throw() {
    if (this.motion.isCalm() || !document.body.animate) return;

    for (let i = 0; i < PIECES; i++) {
      const size = 8 + (i % 4) * 4;
      const piece = document.createElement('i');
      piece.className = 'flying';
      piece.style.cssText = `left:50%; top:45%; width:${size}px; height:${size}px; background:${COLORS[i % COLORS.length]}`;
      document.body.append(piece);

      const seconds = 1.9 + Math.random() * 0.7;
      piece.animate(this.fall(seconds), { duration: seconds * 1000, easing: 'linear' }).onfinish =
        () => piece.remove();
    }
  }

  /** The way of one piece: up fast, then down because of gravity. */
  private fall(seconds: number): Keyframe[] {
    const sideways = (Math.random() - 0.5) * 620;
    const up = -300 - Math.random() * 420;
    const turn = (Math.random() - 0.5) * 900;

    return Array.from({ length: FRAMES + 1 }, (_, frame) => {
      const t = (frame / FRAMES) * seconds;
      const x = sideways * (1 - Math.exp(-t * 1.6));
      const y = up * t + 460 * t * t;
      return {
        transform: `translate3d(${x}px, ${y}px, 0) rotate(${turn * t}deg)`,
        opacity: frame > 16 ? (FRAMES - frame) / 4 : 1,
      };
    });
  }
}
