import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import {
  FormField as FormFieldDirective,
  FormRoot,
  TreeValidationResult,
  form,
  max,
  maxLength,
  min,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ToastStore } from '../../../../core/toast/toast-store';
import { backendErrors, focusFirstError } from '../../../../shared/forms/form-errors';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { FormField } from '../../../../shared/ui/form-field/form-field';
import { Product } from '../../../products/product';
import { ProductApi } from '../../../products/product-api';
import { ProductPicture } from '../../../products/components/product-picture/product-picture';
import { AdminApi } from '../../admin-api';

/** What the form holds. A select always gives text, so categoryId is text here. */
function toFormValue(product?: Product) {
  return {
    name: product?.name ?? '',
    categoryId: product ? `${product.categoryId}` : '',
    price: product?.price ?? (null as number | null),
    stock: product?.stock ?? (0 as number | null),
    description: product?.description ?? '',
    imageUrl: product?.imageUrl ?? '',
    active: product?.active ?? true,
  };
}

/** One page for two jobs: /admin/products/new adds, /admin/products/3 edits. */
@Component({
  selector: 'app-product-form-page',
  imports: [AsyncState, FormField, FormFieldDirective, FormRoot, ProductPicture, RouterLink],
  styleUrl: './product-form-page.css',
  templateUrl: './product-form-page.html',
})
export class ProductFormPage {
  /** Empty when the admin adds a new product. */
  readonly id = input<string>();

  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastStore);

  protected readonly categories = inject(ProductApi).categories();
  protected readonly product = this.api.product(this.id);
  protected readonly loading = computed(
    () => this.product.isLoading() || this.categories.isLoading(),
  );
  protected readonly notFound = computed(() => [400, 404].includes(this.product.statusCode() ?? 0));

  /** Fills the form when the product comes from the API. */
  private readonly model = linkedSignal(() =>
    toFormValue(this.product.hasValue() ? this.product.value() : undefined),
  );

  protected readonly form = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Write a name.' });
      maxLength(path.name, 200, { message: 'Use 200 letters or fewer.' });
      required(path.categoryId, { message: 'Choose a category.' });
      required(path.price, { message: 'Write a price.' });
      min(path.price, 0, { message: "The price can't be below 0." });
      validate(path.price, ({ value }) =>
        /^\d+(\.\d{1,2})?$/.test(`${value() ?? 0}`.replace('-', ''))
          ? undefined
          : { kind: 'price', message: 'Write a price like 12.50.' },
      );
      required(path.stock, { message: 'Write the stock.' });
      min(path.stock, 0, { message: "The stock can't be below 0." });
      max(path.stock, 1_000_000, { message: 'This stock is too high.' });
      validate(path.stock, ({ value }) =>
        Number.isInteger(value() ?? 0)
          ? undefined
          : { kind: 'whole', message: 'Write a whole number.' },
      );
      maxLength(path.description, 2000, { message: 'Use 2000 letters or fewer.' });
      pattern(path.imageUrl, /^(\/[^/].*|https:\/\/.+)?$/, {
        message: 'Start the link with / or https://.',
      });
      maxLength(path.imageUrl, 500, { message: 'This link is too long.' });
    },
    { submission: { action: () => this.save(), onInvalid: (field) => focusFirstError(field) } },
  );

  protected reload() {
    if (this.product.error()) this.product.reload();
    if (this.categories.error()) this.categories.reload();
  }

  private async save(): Promise<TreeValidationResult> {
    const value = this.model();
    try {
      await firstValueFrom(
        this.api.saveProduct(this.id(), {
          ...value,
          categoryId: Number(value.categoryId),
          price: value.price ?? 0,
          stock: value.stock ?? 0,
        }),
      );
      await this.router.navigateByUrl('/admin/products');
      this.toast.show('Product saved');
      return undefined;
    } catch (error) {
      return backendErrors(error, this.form);
    }
  }
}
