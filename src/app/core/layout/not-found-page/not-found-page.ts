import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found-page',
  imports: [RouterLink],
  template: `
    <main class="page">
      <div class="panel empty">
        <h1>Page not found</h1>
        <p class="muted">This page does not exist.</p>
        <a class="btn" routerLink="/products">See products</a>
      </div>
    </main>
  `,
})
export class NotFoundPage {}
