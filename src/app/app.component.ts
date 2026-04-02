import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NotificationService, Toast } from './core/services/notification.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <router-outlet />
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      @for (toast of notificationService.toasts(); track toast.id) {
        <div
          class="rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg transition-all"
          [class]="toastClass(toast)"
          (click)="notificationService.dismiss(toast.id)"
        >
          {{ toast.message }}
        </div>
      }
    </div>
  `,
})
export class AppComponent {
  readonly notificationService = inject(NotificationService);

  toastClass(toast: Toast): string {
    switch (toast.type) {
      case 'success':
        return 'bg-green-600';
      case 'error':
        return 'bg-destructive';
      case 'warning':
        return 'bg-amber-500';
      case 'info':
        return 'bg-primary';
    }
  }
}
