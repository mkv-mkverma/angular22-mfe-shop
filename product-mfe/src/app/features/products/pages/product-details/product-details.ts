import { Component, inject, input } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { switchMap } from 'rxjs';
import { Product } from '../../services/product';
import { AsyncPipe, CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-details',
  imports: [AsyncPipe, CommonModule],
  templateUrl: './product-details.html',
  styleUrl: './product-details.scss',
})
export class ProductDetails {
  // id = input.required<number>();

  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(Product);

  // productDetails = toObservable(this.id).pipe(
  //   // switchMap unsubscribes from the previous inner Observable when a new route parameter arrives.
  //   // switchMap is that we need to transform one Observable into another Observable:
  //   switchMap((id) => this.productService.getProductById(id)),
  // );

  productDetails = this.route.paramMap.pipe(
    switchMap((paramMap) => {
      const id = Number(paramMap.get('id'));
      return this.productService.getProductById(id);
    }),
  );
}
