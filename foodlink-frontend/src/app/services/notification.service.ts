import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, interval, startWith, switchMap, filter } from 'rxjs';
import { NotificationDto } from '../models/admin.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private readonly API_URL = 'http://localhost:8080/api/notifications';

  private unreadCountSubject = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCountSubject.asObservable();

  constructor() {
    // Poll for notifications every 15 seconds if logged in
    interval(15000).pipe(
      startWith(0),
      filter(() => this.authService.isLoggedIn()),
      switchMap(() => this.getUnreadCount())
    ).subscribe({
      next: (res) => {
        this.unreadCountSubject.next(res.unreadCount);
      },
      error: () => {}
    });
  }

  getNotifications(): Observable<NotificationDto[]> {
    return this.http.get<NotificationDto[]>(this.API_URL);
  }

  getUnreadCount(): Observable<{ unreadCount: number }> {
    return this.http.get<{ unreadCount: number }>(`${this.API_URL}/unread-count`);
  }

  markAsRead(id: number): Observable<any> {
    return this.http.put(`${this.API_URL}/${id}/read`, {}).pipe(
      switchMap(() => this.getUnreadCount()),
      switchMap(res => {
        this.unreadCountSubject.next(res.unreadCount);
        return [res];
      })
    );
  }

  markAllAsRead(): Observable<any> {
    return this.http.put(`${this.API_URL}/read-all`, {}).pipe(
      switchMap(() => {
        this.unreadCountSubject.next(0);
        return [true];
      })
    );
  }

  refreshCount() {
    if (this.authService.isLoggedIn()) {
      this.getUnreadCount().subscribe(res => {
        this.unreadCountSubject.next(res.unreadCount);
      });
    }
  }
}
