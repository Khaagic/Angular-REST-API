import { Component, ElementRef, effect, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MotionStore } from '../../../../core/motion/motion-store';
import { WordTitle } from '../../../../shared/motion/word-title';

/**
 * The first thing people see: the products on a table, with palm shadows that move slowly.
 * The photo is always there. The video starts on top of it when it is ready.
 */
@Component({
  selector: 'app-hero',
  imports: [RouterLink, WordTitle],
  styleUrl: './hero.css',
  templateUrl: './hero.html',
})
export class Hero {
  protected readonly motion = inject(MotionStore);
  protected readonly playing = signal(false);
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');

  constructor() {
    effect(() => {
      const video = this.video().nativeElement;
      // The browser plays a video by itself only when it has no sound.
      video.muted = true;
      if (this.motion.stopped() || this.motion.isCalm()) video.pause?.();
      else video.play?.()?.catch(() => {}); // Not allowed to play: the photo stays.
    });
  }
}
