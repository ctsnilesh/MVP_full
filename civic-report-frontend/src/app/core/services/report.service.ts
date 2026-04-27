import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, Page } from '../models/api.model';
import { Report, ReportSummary, Comment } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly base = '/api/reports';

  constructor(private http: HttpClient) {}

  submit(formData: FormData): Observable<ApiResponse<Report>> {
    return this.http.post<ApiResponse<Report>>(this.base, formData);
  }

  getById(id: number): Observable<ApiResponse<Report>> {
    return this.http.get<ApiResponse<Report>>(`${this.base}/${id}`);
  }

  getByRef(ref: string): Observable<ApiResponse<Report>> {
    return this.http.get<ApiResponse<Report>>(`${this.base}/ref/${ref}`);
  }

  getMyReports(page = 0, size = 10): Observable<ApiResponse<Page<ReportSummary>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<Page<ReportSummary>>>(`${this.base}/mine`, { params });
  }

  getAllReports(filters: {
    status?: string;
    priority?: string;
    categoryId?: number;
    departmentId?: number;
    search?: string;
    page?: number;
    size?: number;
  } = {}): Observable<ApiResponse<Page<ReportSummary>>> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this.http.get<ApiResponse<Page<ReportSummary>>>(this.base, { params });
  }

  getAllForMap(): Observable<ApiResponse<ReportSummary[]>> {
    return this.http.get<ApiResponse<ReportSummary[]>>(`${this.base}/map`);
  }

  upvote(id: number): Observable<ApiResponse<{ upvoteCount: number }>> {
    return this.http.post<ApiResponse<{ upvoteCount: number }>>(`${this.base}/${id}/upvote`, {});
  }

  addComment(id: number, body: string, internal = false): Observable<ApiResponse<Comment>> {
    return this.http.post<ApiResponse<Comment>>(`${this.base}/${id}/comments`, { body, internal });
  }

  getComments(id: number): Observable<ApiResponse<Comment[]>> {
    return this.http.get<ApiResponse<Comment[]>>(`${this.base}/${id}/comments`);
  }
}
