import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';

export interface Product {
  id?: number;
  name: string;
  sku: string;
  price: number;
  description?: string;
  costPrice?: number;
  weight?: number;
  dimensions?: string;
  isActive: boolean;
  category: { id: number };
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductSearchOptions {
  categoryId?: number;
  search?: string;
  page?: number;
  size?: number;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:8080/api/v1/products';

  constructor(private http: HttpClient) {}

  getProducts(options?: ProductSearchOptions): Observable<PaginatedResponse<Product> | Product[]> {
    let params = [];
    if (options) {
      if (options.categoryId !== undefined) params.push(`categoryId=${options.categoryId}`);
      if (options.search) params.push(`search=${encodeURIComponent(options.search)}`);
      if (options.page !== undefined) params.push(`page=${options.page}`);
      if (options.size !== undefined) params.push(`size=${options.size}`);
    }
    const query = params.length ? '?' + params.join('&') : '';
    return this.http.get<PaginatedResponse<Product> | Product[]>(`${this.apiUrl}${query}`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`)
      .pipe(
        retry(1),
        catchError(this.handleError)
      );
  }

  createProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, product)
      .pipe(
        catchError(this.handleError)
      );
  }

  updateProduct(id: number, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product)
      .pipe(
        catchError(this.handleError)
      );
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(this.handleError)
      );
  }

  getProductsByCategory(categoryId: number, page: number = 0, size: number = 10): Observable<PaginatedResponse<Product>> {
    return this.getProducts({ categoryId, page, size }) as Observable<PaginatedResponse<Product>>;
  }

  searchProducts(searchTerm: string, page: number = 0, size: number = 10): Observable<PaginatedResponse<Product>> {
    return this.getProducts({ search: searchTerm, page, size }) as Observable<PaginatedResponse<Product>>;
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'An error occurred';
    
    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
      if (error.error && error.error.message) {
        errorMessage = error.error.message;
      }
    }
    
    console.error(errorMessage);
    return throwError(() => new Error(errorMessage));
  }
} 