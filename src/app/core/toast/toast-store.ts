import { Service, signal } from '@angular/core';

/** Shows a short message at the bottom of the screen for 3 seconds. */
@Service()
export class ToastStore {
  private readonly current = signal('');
  private timer?: ReturnType<typeof setTimeout>;

  readonly text = this.current.asReadonly();

  show(text: string) {
    clearTimeout(this.timer);
    this.current.set(text);
    this.timer = setTimeout(() => this.current.set(''), 3000);
  }
}
