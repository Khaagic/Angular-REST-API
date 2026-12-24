import { Service, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthApi, LoginRequest, RegisterRequest } from './auth-api';
import { User } from './user';

/** Knows who is logged in. The login itself is in a cookie that JavaScript can't read. */
@Service()
export class AuthStore {
  private readonly api = inject(AuthApi);
  private readonly current = signal<User | null>(null);

  readonly user = this.current.asReadonly();
  readonly isCustomer = computed(() => this.current()?.role === 'CUSTOMER');
  readonly isAdmin = computed(() => this.current()?.role === 'ADMIN');

  /** Runs one time when the app starts. A visitor gets 401 here, and this is normal. */
  async load() {
    try {
      this.current.set(await firstValueFrom(this.api.me()));
    } catch {
      this.current.set(null);
    }
  }

  async login(request: LoginRequest) {
    this.current.set(await firstValueFrom(this.api.login(request)));
  }

  /** The backend also logs the new customer in. */
  async register(request: RegisterRequest) {
    this.current.set(await firstValueFrom(this.api.register(request)));
  }

  async logout() {
    await firstValueFrom(this.api.logout());
    this.forget();
  }

  /** The login has ended, so nobody is logged in now. */
  forget() {
    this.current.set(null);
  }
}
