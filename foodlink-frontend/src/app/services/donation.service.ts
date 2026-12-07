import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateDonationRequest, DonationDto } from '../models/donation.model';

@Injectable({
  providedIn: 'root'
})
export class DonationService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api/donations';

  createDonation(req: CreateDonationRequest): Observable<DonationDto> {
    return this.http.post<DonationDto>(this.API_URL, req);
  }

  getMyDonations(): Observable<DonationDto[]> {
    return this.http.get<DonationDto[]>(`${this.API_URL}/my`);
  }

  getDonorStats(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/stats`);
  }

  getAvailableDonations(params?: { search?: string; category?: string; foodType?: string; city?: string }): Observable<DonationDto[]> {
    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.category) httpParams = httpParams.set('category', params.category);
    if (params?.foodType) httpParams = httpParams.set('foodType', params.foodType);
    if (params?.city) httpParams = httpParams.set('city', params.city);

    return this.http.get<DonationDto[]>(this.API_URL, { params: httpParams });
  }

  getPublicAvailableDonations(): Observable<DonationDto[]> {
    return this.http.get<DonationDto[]>(`${this.API_URL}/public/available`);
  }

  getDonationById(id: number): Observable<DonationDto> {
    return this.http.get<DonationDto>(`${this.API_URL}/${id}`);
  }

  updateDonation(id: number, req: CreateDonationRequest): Observable<DonationDto> {
    return this.http.put<DonationDto>(`${this.API_URL}/${id}`, req);
  }

  cancelDonation(id: number): Observable<any> {
    return this.http.put(`${this.API_URL}/${id}/cancel`, {});
  }

  deleteDonation(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/${id}`);
  }
}
