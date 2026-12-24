import { Component, inject, input, signal } from '@angular/core';
import {
  FormField as FormFieldDirective,
  FormRoot,
  TreeValidationResult,
  email,
  form,
  required,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../../core/auth/auth-store';
import { backendErrors, focusFirstError } from '../../../shared/forms/form-errors';
import { FormField } from '../../../shared/ui/form-field/form-field';
import { AfterLogin } from '../after-login';

@Component({
  selector: 'app-login-page',
  imports: [FormField, FormFieldDirective, FormRoot, RouterLink],
  templateUrl: './login-page.html',
})
export class LoginPage {
  /** From the URL: /login?returnUrl=/checkout */
  readonly returnUrl = input<string>();

  private readonly auth = inject(AuthStore);
  private readonly afterLogin = inject(AfterLogin);

  private readonly model = signal({ email: '', password: '' });

  protected readonly form = form(
    this.model,
    (path) => {
      required(path.email, { message: 'Write your email.' });
      email(path.email, { message: 'Write a correct email.' });
      required(path.password, { message: 'Write your password.' });
    },
    { submission: { action: () => this.login(), onInvalid: (field) => focusFirstError(field) } },
  );

  private async login(): Promise<TreeValidationResult> {
    try {
      await this.auth.login(this.model());
      await this.afterLogin.open(this.returnUrl());
      return undefined;
    } catch (error) {
      return backendErrors(error, this.form);
    }
  }
}
