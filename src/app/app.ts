import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MotionStore } from './core/motion/motion-store';
import { Toast } from './core/toast/toast';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toast],
  template: `
    <router-outlet />
    <app-toast />
  `,
  host: { '[class.still]': 'motion.stopped()' },
})
export class App {
  protected readonly motion = inject(MotionStore);
}
