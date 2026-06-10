import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

let redirecting = false;

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  const isAuthRequest = req.url.includes('/auth/');

  const handled = !token || isAuthRequest
    ? next(req)
    : next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));

  return handled.pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !isAuthRequest && !redirecting) {
        redirecting = true;
        authService.logout();
        router.navigate(['/login']).then(() => { redirecting = false; });
      }
      return throwError(() => err);
    })
  );
};
