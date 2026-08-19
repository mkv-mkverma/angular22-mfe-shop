import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';
export const routes: Routes = [
  {
    path: 'products',
    loadChildren: () => loadRemoteModule('product-mfe', './routes').then((m) => m.routes),
  },
  {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full',
  },
];
