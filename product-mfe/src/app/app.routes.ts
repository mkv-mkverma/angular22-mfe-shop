import { Routes } from '@angular/router';
import { ProductList } from './features/products/pages/product-list/product-list';
import { ProductDetails } from './features/products/pages/product-details/product-details';

export const routes: Routes = [
  {
    path: '',
    component: ProductList,
  },
  {
    path: ':id',
    component: ProductDetails,
  },
  // {
  //   path: '',
  //   redirectTo: 'products',
  //   pathMatch: 'full',
  // },
];
