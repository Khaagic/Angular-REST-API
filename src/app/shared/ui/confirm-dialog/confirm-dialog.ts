import { Component, ElementRef, input, output, viewChild } from '@angular/core';

/** Asks before a step that can't be undone. Call open() to show it. */
@Component({
  selector: 'app-confirm-dialog',
  styleUrl: './confirm-dialog.css',
  template: `
    <dialog #box aria-labelledby="confirm-title">
      <h2 id="confirm-title">{{ title() }}</h2>
      <p>{{ text() }}</p>
      <div class="row left">
        <button class="btn danger" type="button" (click)="yes()">{{ yesText() }}</button>
        <button class="btn second" type="button" (click)="box.close()">{{ noText() }}</button>
      </div>
    </dialog>
  `,
})
export class ConfirmDialog {
  readonly title = input.required<string>();
  readonly text = input('');
  readonly yesText = input('Yes');
  readonly noText = input('No');
  readonly confirmed = output<void>();

  private readonly box = viewChild.required<ElementRef<HTMLDialogElement>>('box');

  open() {
    this.box().nativeElement.showModal();
  }

  protected yes() {
    this.box().nativeElement.close();
    this.confirmed.emit();
  }
}
