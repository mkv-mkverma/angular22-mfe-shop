import { Component, inject } from '@angular/core';
import { Product } from '../../services/product';
import { AsyncPipe, CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { IProduct } from '../../models/product';

@Component({
  selector: 'app-product-list',
  imports: [AsyncPipe, ReactiveFormsModule, RouterLink, CommonModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList {
  searchControl = new FormControl('', { nonNullable: true });
  categoryControl = new FormControl('', { nonNullable: true });

  private readonly productService = inject(Product);
  private readonly route = inject(ActivatedRoute);

  userId$ = this.route.queryParamMap.pipe(map((query) => query.get('userId')));

  // products$ = this.searchControl.valueChanges.pipe(
  //   debounceTime(500),
  //   distinctUntilChanged(),
  //   filter((e) => e.length > 2),
  //   // switchMap unsubscribes from the previous inner Observable when a new value arrives, while
  //   // mergeMap keeps previous inner Observables running concurrently.
  //   switchMap((query) => {
  //     if (!query.trim()) {
  //       return this.productService.getProducts();
  //     }
  //     return this.productService.searchProducts(query);
  //   }),
  // );

  categories$ = this.productService.getCategory();

  search$ = this.searchControl.valueChanges.pipe(
    startWith(this.searchControl.value),
    debounceTime(500),
    distinctUntilChanged(),
    filter((e) => e.length === 0 || e.length > 2),
    catchError((e) => of(e)),
  );

  category$ = this.categoryControl.valueChanges.pipe(
    startWith(this.categoryControl.value),
    distinctUntilChanged(),
    catchError((e) => of(e)),
  );

  products$ = combineLatest([this.search$, this.category$]).pipe(
    switchMap(([search, category]) => {
      if (category) {
        return this.productService.getProductsByCategory(category);
      }
      if (search.trim()) {
        return this.productService.searchProducts(search);
      }
      return this.productService.getProducts();
    }),
  );

  reset() {
    this.searchControl.reset();
    this.categoryControl.reset();
  }

  addToCart(product: IProduct): void {
    // window.dispatchEvent(new CustomEvent('',{}))
    window.dispatchEvent(new CustomEvent('cart:add', { detail: product }));
  }
}
