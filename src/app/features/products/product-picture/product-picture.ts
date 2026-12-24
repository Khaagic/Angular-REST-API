import { Component, input, linkedSignal } from '@angular/core';

const NO_PICTURE = 'images/products/no-picture.svg';

/** The product picture. A missing or broken picture shows a box. */
@Component({
  selector: 'app-product-picture',
  styleUrl: './product-picture.css',
  template: `<img [src]="source()" [alt]="alt()" (error)="source.set(noPicture)" />`,
})
export class ProductPicture {
  readonly url = input.required<string | null>();
  /** Leave it empty when the product name is next to the picture. */
  readonly alt = input('');

  protected readonly noPicture = NO_PICTURE;
  protected readonly source = linkedSignal(() => this.url() || NO_PICTURE);
}
