import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notificationService = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      let message = 'An unexpected error occurred';

      if (error.status === 0) {
        message = 'Unable to connect to the server';
      } else if (error.status === 403) {
        message = 'You do not have permission to perform this action';
      } else if (error.status === 404) {
        message = 'The requested resource was not found';
      } else if (error.status === 409) {
        message = error.error?.message || 'A conflict occurred';
      } else if (error.status === 400) {
        message = error.error?.message || 'Invalid request';
      } else if (error.status >= 500) {
        message = 'Server error. Please try again later';
      }

      notificationService.error(message);
      return throwError(() => error);
    })
  );
};
