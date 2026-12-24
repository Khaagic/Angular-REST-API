import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../auth/auth-store';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  styleUrl: './footer.css',
  template: `
    <footer>
      <div class="about">
        <b>Mini Shop</b>
        <p>Craft and food from Cambodia. Pay in cash when your order arrives.</p>
      </div>
      <nav aria-label="Bottom of the page">
        <a class="link" routerLink="/products">Products</a>
        <a class="link" routerLink="/cart">Cart</a>
        @if (auth.isCustomer()) {
          <a class="link" routerLink="/orders">My orders</a>
        } @else if (!auth.user()) {
          <a class="link" routerLink="/login">Log in</a>
          <a class="link" routerLink="/register">Create an account</a>
        }
      </nav>
    </footer>
  `,
})
export class Footer {
  protected readonly auth = inject(AuthStore);
}
