import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NgoRequirementDto, RecommendationDto } from '../models/recommendation.model';

@Injectable({
  providedIn: 'root'
})
export class RecommendationService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api/recommendations';

  getRecommendations(filters?: {
    minScore?: number;
    urgentOnly?: boolean;
    category?: string;
  }): Observable<RecommendationDto[]> {
    let params = new HttpParams();
    if (filters?.minScore !== undefined && filters.minScore !== null) {
      params = params.set('minScore', filters.minScore.toString());
    }
    if (filters?.urgentOnly) {
      params = params.set('urgentOnly', 'true');
    }
    if (filters?.category) {
      params = params.set('category', filters.category);
    }
    return this.http.get<RecommendationDto[]>(this.apiUrl, { params });
  }

  analyzeAdHoc(requirement: NgoRequirementDto): Observable<RecommendationDto[]> {
    return this.http.post<RecommendationDto[]>(`${this.apiUrl}/analyze`, requirement);
  }

  getRequirement(): Observable<NgoRequirementDto> {
    return this.http.get<NgoRequirementDto>(`${this.apiUrl}/requirement`);
  }

  updateRequirement(requirement: NgoRequirementDto): Observable<NgoRequirementDto> {
    return this.http.put<NgoRequirementDto>(`${this.apiUrl}/requirement`, requirement);
  }
}
