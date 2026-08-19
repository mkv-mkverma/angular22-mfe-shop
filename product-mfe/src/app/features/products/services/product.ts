import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { ICategory, ProductResponse } from '../models/product';
import { Observable } from 'rxjs';
import { IProduct } from '../models/product';
@Service()
export class Product {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://dummyjson.com/products';

  getProducts(): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.apiUrl}`);
  }

  getProductById(id: number): Observable<IProduct> {
    return this.http.get<IProduct>(`${this.apiUrl}/${id}`);
  }

  searchProducts(query: string): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.apiUrl}/search?q=${query}`);
  }

  getProductsByCategory(category: string): Observable<ProductResponse> {
    return this.http.get<ProductResponse>(`${this.apiUrl}/category/${category}`);
  }

  getCategory(): Observable<ICategory[]> {
    return this.http.get<ICategory[]>(`${this.apiUrl}/categories`);
  }
}
