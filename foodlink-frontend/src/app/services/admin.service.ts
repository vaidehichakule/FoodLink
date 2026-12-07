import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AdminDashboardStatsDto } from '../models/admin.model';
import { UserDto, UserRole } from '../models/user.model';
import { DonationDto } from '../models/donation.model';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api/admin';

  getReports(): Observable<AdminDashboardStatsDto> {
    return this.http.get<AdminDashboardStatsDto>(`${this.API_URL}/reports`);
  }

  getPublicStats(): Observable<AdminDashboardStatsDto> {
    return this.http.get<AdminDashboardStatsDto>(`${this.API_URL}/reports/public`);
  }

  getUsers(role?: UserRole, search?: string): Observable<UserDto[]> {
    let params = new HttpParams();
    if (role) params = params.set('role', role);
    if (search) params = params.set('search', search);
    return this.http.get<UserDto[]>(`${this.API_URL}/users`, { params });
  }

  toggleUserStatus(userId: number): Observable<UserDto> {
    return this.http.put<UserDto>(`${this.API_URL}/users/${userId}/toggle-status`, {});
  }

  deleteUser(userId: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/users/${userId}`);
  }

  verifyNgo(userId: number, verified: boolean, notes?: string): Observable<UserDto> {
    return this.http.put<UserDto>(`${this.API_URL}/ngos/${userId}/verify`, { verified, notes });
  }

  getAllDonations(status?: string): Observable<DonationDto[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<DonationDto[]>(`${this.API_URL}/donations`, { params });
  }

  deleteDonation(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/donations/${id}`);
  }
}
