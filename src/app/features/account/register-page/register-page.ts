import { Component, inject, input, signal } from '@angular/core';
import {
  FormField as FormFieldDirective,
  FormRoot,
  TreeValidationResult,
  email,
  form,
  maxLength,
  minLength,
  required,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../../core/auth/auth-store';
import { backendErrors, focusFirstError } from '../../../shared/forms/form-errors';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { AfterLogin } from '../after-login';

@Component({
  selector: 'app-register-page',
  imports: [FormField, FormFieldDirective, FormRoot, RouterLink],
  templateUrl: './register-page.html',
})
export class RegisterPage {
  /** From the URL: /register?returnUrl=/checkout */
  readonly returnUrl = input<string>();

  private readonly auth = inject(AuthStore);
  private readonly afterLogin = inject(AfterLogin);

  private readonly model = signal({ name: '', email: '', password: '' });

  protected readonly form = form(
    this.model,
    (path) => {
      required(path.name, { message: 'Write your name.' });
      maxLength(path.name, 100, { message: 'Use 100 letters or fewer.' });
      required(path.email, { message: 'Write your email.' });
      email(path.email, { message: 'Write a correct email.' });
      required(path.password, { message: 'Write a password.' });
      minLength(path.password, 8, { message: 'Use 8 letters or more.' });
    },
    { submission: { action: () => this.register(), onInvalid: (field) => focusFirstError(field) } },
  );

  private async register(): Promise<TreeValidationResult> {
    try {
      await this.auth.register(this.model());
      await this.afterLogin.open(this.returnUrl());
      return undefined;
    } catch (error) {
      return backendErrors(error, this.form, this.form.email);
    }
  }
}
