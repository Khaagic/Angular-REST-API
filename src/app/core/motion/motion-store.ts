import { Service, signal } from '@angular/core';

/** The "Stop movement" button, and the computer's own setting for less movement. */
@Service()
export class MotionStore {
  readonly stopped = signal(false);

  toggle() {
    this.stopped.update((stopped) => !stopped);
  }

  /** True when nothing should move. */
  isCalm() {
    return (
      this.stopped() ||
      (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
    );
  }
}
