import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, UserRole, UserSummary } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private readonly API_URL = 'http://localhost:8080/api/auth';
  private readonly TOKEN_KEY = 'foodlink_jwt_token';
  private readonly USER_KEY = 'foodlink_user_info';

  private currentUserSubject = new BehaviorSubject<UserSummary | null>(this.getStoredUser());
  currentUser$ = this.currentUserSubject.asObservable();

  login(credentials: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap(res => {
        this.saveAuthSession(res);
      })
    );
  }

  register(data: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/register`, data).pipe(
      tap(res => {
        this.saveAuthSession(res);
      })
    );
  }

  logout() {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getCurrentUser(): UserSummary | null {
    return this.currentUserSubject.getValue();
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user ? user.role === role : false;
  }

  getDashboardRouteForUser(): string {
    const user = this.getCurrentUser();
    if (!user) return '/login';
    switch (user.role) {
      case 'ROLE_DONOR': return '/donor/dashboard';
      case 'ROLE_NGO': return '/ngo/dashboard';
      case 'ROLE_VOLUNTEER': return '/volunteer/dashboard';
      case 'ROLE_ADMIN': return '/admin/dashboard';
      default: return '/';
    }
  }

  private saveAuthSession(res: AuthResponse) {
    localStorage.setItem(this.TOKEN_KEY, res.token);
    const summary: UserSummary = {
      id: res.id,
      email: res.email,
      fullName: res.fullName,
      phone: res.phone,
      role: res.role,
      status: res.status,
      organizationName: res.organizationName,
      verified: res.verified
    };
    localStorage.setItem(this.USER_KEY, JSON.stringify(summary));
    this.currentUserSubject.next(summary);
  }

  private getStoredUser(): UserSummary | null {
    try {
      const data = localStorage.getItem(this.USER_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }
}
