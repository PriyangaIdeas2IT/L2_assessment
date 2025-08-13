import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private apiUrl = 'http://localhost:8080/api/v1/notifications';

  constructor(private http: HttpClient) {}

  getAlerts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/alerts`);
  }

  acknowledgeAlert(id: number): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/alerts/${id}/acknowledge`, {});
  }

  sendEmailNotification(notification: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/email`, notification);
  }
} 