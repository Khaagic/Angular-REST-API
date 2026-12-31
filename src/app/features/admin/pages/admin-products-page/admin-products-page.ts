import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { keepLast } from '../../../../core/api/keep-last';
import { toPageNumber } from '../../../../core/api/page';
import { AsyncState } from '../../../../shared/ui/async-state/async-state';
import { Pagination } from '../../../../shared/ui/pagination/pagination';
import { ProductPicture } from '../../../products/components/product-picture/product-picture';
import { AdminApi } from '../../admin-api';

@Component({
  selector: 'app-admin-products-page',
  imports: [AsyncState, CurrencyPipe, Pagination, ProductPicture, RouterLink],
  styleUrl: './admin-products-page.css',
  templateUrl: './admin-products-page.html',
})
export class AdminProductsPage {
  readonly page = input(1, { transform: toPageNumber });

  private readonly router = inject(Router);
  protected readonly products = inject(AdminApi).products(this.page);
  protected readonly result = keepLast(this.products);

  protected show(page: number) {
    this.router.navigate(['/admin/products'], { queryParams: { page } });
  }
}
