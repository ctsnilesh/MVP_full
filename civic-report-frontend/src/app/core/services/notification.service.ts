import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApiResponse, Page } from '../models/api.model';
import { Notification } from '../models/report.model';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly base = '/api/notifications';
  private unreadCount = new BehaviorSubject<number>(0);
  unreadCount$ = this.unreadCount.asObservable();

  constructor(private http: HttpClient) {}

  getAll(page = 0, size = 20): Observable<ApiResponse<Page<Notification>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<Page<Notification>>>(this.base, { params });
  }

  fetchUnreadCount(): void {
    this.http.get<ApiResponse<{ count: number }>>(`${this.base}/unread-count`)
      .subscribe(r => this.unreadCount.next(r.data?.count ?? 0));
  }

  markRead(id: number): Observable<ApiResponse<void>> {
    return this.http.put<ApiResponse<void>>(`${this.base}/${id}/read`, {})
      .pipe(tap(() => this.fetchUnreadCount()));
  }

  markAllRead(): Observable<ApiResponse<void>> {
    return this.http.put<ApiResponse<void>>(`${this.base}/read-all`, {})
      .pipe(tap(() => this.unreadCount.next(0)));
  }

  setUnreadCount(n: number): void { this.unreadCount.next(n); }
}
