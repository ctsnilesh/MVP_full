import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api.model';
import { AnalyticsData } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  constructor(private http: HttpClient) {}

  getDashboard(departmentId?: number): Observable<ApiResponse<AnalyticsData>> {
    let params = new HttpParams();
    if (departmentId != null) params = params.set('departmentId', String(departmentId));
    return this.http.get<ApiResponse<AnalyticsData>>('/api/analytics/dashboard', { params });
  }
}
