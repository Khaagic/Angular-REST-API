import { Routes } from '@angular/router';
import { adminGuard } from './core/auth/admin-guard';
import { customerGuard } from './core/auth/customer-guard';
import { visitorGuard } from './core/auth/visitor-guard';
import { NotFoundPage } from './core/layout/not-found-page/not-found-page';
import { ShopLayout } from './core/layout/shop-layout/shop-layout';

export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.adminRoutes),
  },
  {
    path: '',
    component: ShopLayout,
    children: [
      {
        path: '',
        title: 'Mini Shop',
        loadComponent: () =>
          import('./features/home/pages/home-page/home-page').then((m) => m.HomePage),
      },
      {
        path: 'products',
        title: 'Products | Mini Shop',
        loadComponent: () =>
          import('./features/products/pages/products-page/products-page').then(
            (m) => m.ProductsPage,
          ),
      },
      {
        path: 'products/:id',
        title: 'Product | Mini Shop',
        loadComponent: () =>
          import('./features/products/pages/product-detail-page/product-detail-page').then(
            (m) => m.ProductDetailPage,
          ),
      },
      {
        path: 'cart',
        title: 'Your cart | Mini Shop',
        loadComponent: () =>
          import('./features/cart/pages/cart-page/cart-page').then((m) => m.CartPage),
      },
      {
        path: 'login',
        title: 'Log in | Mini Shop',
        canActivate: [visitorGuard],
        loadComponent: () =>
          import('./features/account/login-page/login-page').then((m) => m.LoginPage),
      },
      {
        path: 'register',
        title: 'Create an account | Mini Shop',
        canActivate: [visitorGuard],
        loadComponent: () =>
          import('./features/account/register-page/register-page').then((m) => m.RegisterPage),
      },
      {
        path: 'checkout',
        title: 'Checkout | Mini Shop',
        canActivate: [customerGuard],
        loadComponent: () =>
          import('./features/checkout/checkout-page/checkout-page').then((m) => m.CheckoutPage),
      },
      {
        path: 'orders',
        title: 'My orders | Mini Shop',
        canActivate: [customerGuard],
        loadComponent: () =>
          import('./features/orders/pages/orders-page/orders-page').then((m) => m.OrdersPage),
      },
      {
        path: 'orders/:id',
        title: 'Order | Mini Shop',
        canActivate: [customerGuard],
        loadComponent: () =>
          import('./features/orders/pages/order-detail-page/order-detail-page').then(
            (m) => m.OrderDetailPage,
          ),
      },
      { path: '**', title: 'Page not found | Mini Shop', component: NotFoundPage },
    ],
  },
];
