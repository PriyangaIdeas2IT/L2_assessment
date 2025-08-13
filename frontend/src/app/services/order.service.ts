import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:8080/api/v1/orders';

  constructor(private http: HttpClient) {}

  getPurchaseOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/purchase`);
  }

  getPurchaseOrder(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/purchase/${id}`);
  }

  createPurchaseOrder(order: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/purchase`, order);
  }

  updatePurchaseOrder(id: number, order: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/purchase/${id}`, order);
  }
} 