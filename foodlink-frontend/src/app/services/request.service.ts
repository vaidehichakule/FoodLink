import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateRequestDto, RequestDto } from '../models/request.model';

@Injectable({
  providedIn: 'root'
})
export class RequestService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api/requests';

  createRequest(req: CreateRequestDto): Observable<RequestDto> {
    return this.http.post<RequestDto>(this.API_URL, req);
  }

  getNgoRequests(status?: string): Observable<RequestDto[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    return this.http.get<RequestDto[]>(`${this.API_URL}/my`, { params });
  }

  getDonorRequests(): Observable<RequestDto[]> {
    return this.http.get<RequestDto[]>(`${this.API_URL}/donor`);
  }

  getNgoStats(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/ngo-stats`);
  }

  acceptRequest(id: number): Observable<RequestDto> {
    return this.http.put<RequestDto>(`${this.API_URL}/${id}/accept`, {});
  }

  rejectRequest(id: number): Observable<RequestDto> {
    return this.http.put<RequestDto>(`${this.API_URL}/${id}/reject`, {});
  }
}
