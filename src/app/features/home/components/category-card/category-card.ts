import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category } from '../../../products/product';
import { ProductApi } from '../../../products/product-api';
import { ProductPicture } from '../../../products/components/product-picture/product-picture';

/** A category has no picture of its own, so the card shows the newest product in it. */
@Component({
  selector: 'app-category-card',
  imports: [ProductPicture, RouterLink],
  styleUrl: './category-card.css',
  template: `
    <a routerLink="/products" [queryParams]="{ categoryId: category().id }">
      <app-product-picture [url]="picture()" />
      <b>{{ category().name }}</b>
      <span class="muted"
        >{{ category().productCount }}
        {{ category().productCount === 1 ? 'product' : 'products' }}</span
      >
    </a>
  `,
})
export class CategoryCard {
  readonly category = input.required<Category>();

  private readonly newest = inject(ProductApi).products(() => ({
    categoryId: this.category().id,
    size: 1,
  }));
  protected readonly picture = computed(() =>
    this.newest.hasValue() ? (this.newest.value().items[0]?.imageUrl ?? null) : null,
  );
}
