import { Component, inject } from '@angular/core';
import { ToastStore } from './toast-store';

@Component({
  selector: 'app-toast',
  styleUrl: './toast.css',
  template: `<div role="status">
    @if (store.text(); as text) {
      <p>{{ text }}</p>
    }
  </div>`,
})
export class Toast {
  protected readonly store = inject(ToastStore);
}
