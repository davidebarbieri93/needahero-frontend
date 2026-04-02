import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';
import { CustomerDashboardComponent } from './customer-dashboard/customer-dashboard.component';
import { HeroDashboardComponent } from './hero-dashboard/hero-dashboard.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CustomerDashboardComponent, HeroDashboardComponent],
  template: `
    @if (auth.isHero()) {
      <app-hero-dashboard />
    } @else {
      <app-customer-dashboard />
    }
  `,
})
export class DashboardComponent {
  readonly auth = inject(AuthService);
}
