import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/shop-page/shop-page').then((m) => m.ShopPage),
  },
  // {
  //   path: 'products',
  //   loadChildren: () => loadRemoteModule('product-mfe', './routes').then((m) => m.routes),
  // },
  // {
  //   path: 'cart',
  //   loadChildren: () => loadRemoteModule('cart-mfe', './routes').then((m) => m.routes),
  // },
  // {
  //   path: '',
  //   loadComponent: () => import('./layout/shop-layout/shop-layout').then((m) => m.ShopLayout),
  //   children: [
  //     {
  //       path: '',
  //       loadChildren: () => loadRemoteModule('product-mfe', './routes').then((m) => m.routes),
  //     },
  //   ],
  // },
  // {
  //   path: '',
  //   redirectTo: 'products',
  //   pathMatch: 'full',
  // },
];
