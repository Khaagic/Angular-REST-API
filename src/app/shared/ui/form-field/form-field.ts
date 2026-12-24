import { Component, ElementRef, afterRenderEffect, computed, inject, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';

let nextId = 0;

/**
 * A label, the input inside it, and the error message:
 *   <app-form-field label="Email" [field]="form.email">
 *     <input class="input" type="email" [formField]="form.email" />
 *   </app-form-field>
 */
@Component({
  selector: 'app-form-field',
  styleUrl: './form-field.css',
  template: `
    <label [attr.for]="id">{{ label() }}</label>
    <ng-content />
    @if (hint(); as text) {
      <small class="muted">{{ text }}</small>
    }
    @if (error(); as text) {
      <p [id]="id + '-error'">{{ text }}</p>
    }
  `,
})
export class FormField {
  readonly label = input.required<string>();
  readonly field = input.required<FieldTree<unknown>>();
  readonly hint = input('');

  protected readonly id = `field-${nextId++}`;

  /** The first error, but only after the person used the field. */
  protected readonly error = computed(() => {
    const state = this.field()();
    return state.touched() ? state.errors()[0]?.message : undefined;
  });

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    // Connect the input with its label and its error, so a screen reader reads both.
    afterRenderEffect(() => {
      const control = host.querySelector('input, select, textarea');
      if (!control) return;
      control.id = this.id;
      control.setAttribute('aria-invalid', String(!!this.error()));
      if (this.error()) control.setAttribute('aria-describedby', `${this.id}-error`);
      else control.removeAttribute('aria-describedby');
    });
  }
}
