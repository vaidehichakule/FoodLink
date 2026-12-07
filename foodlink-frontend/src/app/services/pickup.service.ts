import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PickupTaskDto, UpdatePickupStatusDto } from '../models/pickup.model';

@Injectable({
  providedIn: 'root'
})
export class PickupService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:8080/api/pickups';

  getVolunteerTasks(): Observable<PickupTaskDto[]> {
    return this.http.get<PickupTaskDto[]>(`${this.API_URL}/volunteer`);
  }

  getNgoTasks(): Observable<PickupTaskDto[]> {
    return this.http.get<PickupTaskDto[]>(`${this.API_URL}/ngo`);
  }

  getVolunteerStats(): Observable<any> {
    return this.http.get<any>(`${this.API_URL}/stats`);
  }

  getTaskById(id: number): Observable<PickupTaskDto> {
    return this.http.get<PickupTaskDto>(`${this.API_URL}/${id}`);
  }

  acceptTask(id: number): Observable<PickupTaskDto> {
    return this.http.put<PickupTaskDto>(`${this.API_URL}/${id}/accept`, {});
  }

  updateStatus(id: number, req: UpdatePickupStatusDto): Observable<PickupTaskDto> {
    return this.http.put<PickupTaskDto>(`${this.API_URL}/${id}/status`, req);
  }

  confirmReceipt(id: number): Observable<PickupTaskDto> {
    return this.http.put<PickupTaskDto>(`${this.API_URL}/${id}/confirm-receipt`, {});
  }
}
