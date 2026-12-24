import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { API_URL } from '../api/api-url';
import { User } from './user';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
}

@Service()
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/auth`;

  me() {
    return this.http.get<User>(`${this.url}/me`);
  }

  login(request: LoginRequest) {
    return this.http.post<User>(`${this.url}/login`, request);
  }

  register(request: RegisterRequest) {
    return this.http.post<User>(`${this.url}/register`, request);
  }

  logout() {
    return this.http.post<void>(`${this.url}/logout`, null);
  }
}
