import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const credentialsInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req.clone({ withCredentials: true })).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        // Session expired or not logged in — clear local state and redirect
        localStorage.removeItem('cr_user');
        router.navigate(['/auth/login'], { queryParams: { expired: '1' } });
      }
      return throwError(() => err);
    })
  );
};
