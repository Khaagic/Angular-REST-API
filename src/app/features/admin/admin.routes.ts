import { Routes } from '@angular/router';
import { AdminCategoriesPage } from './admin-categories-page/admin-categories-page';
import { AdminLayout } from './admin-layout/admin-layout';
import { AdminOrdersPage } from './admin-orders-page/admin-orders-page';
import { AdminProductsPage } from './admin-products-page/admin-products-page';
import { ProductFormPage } from './product-form-page/product-form-page';

/** The browser downloads this part only when an admin opens it. */
export const adminRoutes: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'products' },
      { path: 'products', title: 'Products | Mini Shop admin', component: AdminProductsPage },
      { path: 'products/new', title: 'Add product | Mini Shop admin', component: ProductFormPage },
      { path: 'products/:id', title: 'Edit product | Mini Shop admin', component: ProductFormPage },
      { path: 'categories', title: 'Categories | Mini Shop admin', component: AdminCategoriesPage },
      { path: 'orders', title: 'Orders | Mini Shop admin', component: AdminOrdersPage },
    ],
  },
];
