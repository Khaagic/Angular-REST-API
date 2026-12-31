import { Component, inject, linkedSignal, signal } from '@angular/core';
import {
  FormField as FormFieldDirective,
  FormRoot,
  TreeValidationResult,
  form,
  maxLength,
  required,
} from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { keepLast } from '../../../../core/api/keep-last';
import { ToastStore } from '../../../../core/toast/toast-store';
import { backendErrors, focusFirstError } from '../../../../shared/forms/form-errors';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { FormField } from '../../../../shared/ui/form-field/form-field';
import { Category } from '../../../products/product';
import { ProductApi } from '../../../products/product-api';
import { AdminApi } from '../../admin-api';

@Component({
  selector: 'app-admin-categories-page',
  imports: [AsyncState, FormField, FormFieldDirective, FormRoot],
  templateUrl: './admin-categories-page.html',
})
export class AdminCategoriesPage {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastStore);

  protected readonly categories = inject(ProductApi).categories();
  protected readonly list = keepLast(this.categories);

  /** null: the form adds a new category */
  protected readonly editing = signal<Category | null>(null);

  private readonly model = linkedSignal(() => ({ name: this.editing()?.name ?? '' }));

  protected readonly form = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Write a name.' });
      maxLength(path.name, 100, { message: 'Use 100 letters or fewer.' });
    },
    { submission: { action: () => this.save(), onInvalid: (field) => focusFirstError(field) } },
  );

  protected edit(category: Category | null) {
    this.editing.set(category);
    this.form().reset();
    this.form.name().focusBoundControl();
  }

  private async save(): Promise<TreeValidationResult> {
    try {
      await firstValueFrom(this.api.saveCategory(this.editing()?.id, this.model().name));
      this.editing.set(null);
      this.model.set({ name: '' });
      this.form().reset();
      this.categories.reload();
      this.toast.show('Category saved');
      return undefined;
    } catch (error) {
      return backendErrors(error, this.form, this.form.name);
    }
  }
}
