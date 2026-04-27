import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../models/api.model';
import { Report } from '../models/report.model';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly base = '/api/admin';

  constructor(private http: HttpClient) {}

  updateStatus(reportId: number, status: string, note?: string): Observable<ApiResponse<Report>> {
    return this.http.put<ApiResponse<Report>>(`${this.base}/reports/${reportId}/status`, { status, note });
  }

  assignReport(reportId: number, req: { departmentId: number; staffId?: number; dueDate?: string; notes?: string; }): Observable<ApiResponse<Report>> {
    return this.http.put<ApiResponse<Report>>(`${this.base}/reports/${reportId}/assign`, req);
  }

  addInternalComment(reportId: number, body: string): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.base}/reports/${reportId}/comments`, { body, internal: true });
  }

  getAllStaff(): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(`${this.base}/staff`);
  }

  getStaffByDept(deptId: number): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>(`${this.base}/staff/department/${deptId}`);
  }

  createStaff(data: { departmentId: number; fullName: string; email: string; password: string; phone?: string; }): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(`${this.base}/staff`, data);
  }

  toggleUserActive(userId: number): Observable<ApiResponse<void>> {
    return this.http.put<ApiResponse<void>>(`${this.base}/users/${userId}/toggle-active`, {});
  }

  getRoutingRules(): Observable<ApiResponse<any[]>> {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/routing-rules`);
  }

  createRoutingRule(data: any): Observable<ApiResponse<any>> {
    return this.http.post<ApiResponse<any>>(`${this.base}/routing-rules`, data);
  }

  deleteRoutingRule(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/routing-rules/${id}`);
  }
}
