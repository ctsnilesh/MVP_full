import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { User, RegisterRequest } from '../models/user.model';
import { ApiResponse } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly base = '/api/auth';
  private userSubject = new BehaviorSubject<User | null>(null);
  user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    const stored = localStorage.getItem('cr_user');
    if (stored) this.userSubject.next(JSON.parse(stored));
  }

  get currentUser(): User | null { return this.userSubject.value; }
  get isLoggedIn(): boolean { return !!this.userSubject.value; }
  get isAdmin(): boolean { return this.userSubject.value?.role === 'ADMIN'; }
  get isStaff(): boolean { return ['ADMIN','STAFF'].includes(this.userSubject.value?.role ?? ''); }

  login(email: string, password: string): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(`${this.base}/login`, { email, password })
      .pipe(tap(res => { if (res.success) this.setUser(res.data); }));
  }

  register(req: RegisterRequest): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>(`${this.base}/register`, req);
  }

  logout(): void {
    this.http.post(`${this.base}/logout`, {}).subscribe();
    this.clearUser();
    this.router.navigate(['/auth/login']);
  }

  me(): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.base}/me`)
      .pipe(tap(res => { if (res.success) this.setUser(res.data); }));
  }

  private setUser(user: User): void {
    this.userSubject.next(user);
    localStorage.setItem('cr_user', JSON.stringify(user));
  }

  private clearUser(): void {
    this.userSubject.next(null);
    localStorage.removeItem('cr_user');
  }
}
