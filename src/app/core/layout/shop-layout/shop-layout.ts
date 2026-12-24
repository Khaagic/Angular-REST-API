import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Footer } from '../footer/footer';
import { Header } from '../header/header';

/** Every shop page: the header, the page and the footer. */
@Component({
  selector: 'app-shop-layout',
  imports: [Footer, Header, RouterOutlet],
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }
    .content {
      flex: 1;
    }
  `,
  template: `
    <app-header />
    <div class="content"><router-outlet /></div>
    <app-footer />
  `,
})
export class ShopLayout {}
