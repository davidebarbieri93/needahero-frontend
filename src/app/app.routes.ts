import { Routes } from '@angular/router';
import { MainLayoutComponent } from './shared/layouts/main-layout/main-layout.component';
import { DashboardLayoutComponent } from './shared/layouts/dashboard-layout/dashboard-layout.component';
import { authGuard, roleGuard } from './core/auth/auth.guard';
import { UserRole } from './core/models/common.model';

export const routes: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/landing/landing.component').then(
            (m) => m.LandingComponent
          ),
      },
      {
        path: 'jobs',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/jobs/job-list/job-list.component').then(
                (m) => m.JobListComponent
              ),
          },
          {
            path: 'create',
            canActivate: [authGuard],
            loadComponent: () =>
              import('./features/jobs/job-create/job-create.component').then(
                (m) => m.JobCreateComponent
              ),
          },
          {
            path: ':jobId',
            loadComponent: () =>
              import('./features/jobs/job-detail/job-detail.component').then(
                (m) => m.JobDetailComponent
              ),
          },
          {
            path: ':jobId/propose',
            canActivate: [authGuard],
            loadComponent: () =>
              import('./features/proposals/proposal-form/proposal-form.component').then(
                (m) => m.ProposalFormComponent
              ),
          },
          {
            path: ':jobId/review',
            canActivate: [authGuard],
            loadComponent: () =>
              import('./features/reviews/review-form/review-form.component').then(
                (m) => m.ReviewFormComponent
              ),
          },
        ],
      },
      {
        path: 'heroes',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/heroes/hero-search/hero-search.component').then(
                (m) => m.HeroSearchComponent
              ),
          },
          {
            path: ':heroId',
            loadComponent: () =>
              import(
                './features/heroes/hero-profile/hero-profile.component'
              ).then((m) => m.HeroProfileComponent),
          },
        ],
      },
    ],
  },
  {
    path: 'dashboard',
    component: DashboardLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './features/dashboard/dashboard.component'
          ).then((m) => m.DashboardComponent),
      },
      {
        path: 'jobs',
        loadComponent: () =>
          import(
            './features/dashboard/customer-dashboard/customer-dashboard.component'
          ).then((m) => m.CustomerDashboardComponent),
      },
      {
        path: 'find-jobs',
        loadComponent: () =>
          import('./features/jobs/job-list/job-list.component').then(
            (m) => m.JobListComponent
          ),
      },
      {
        path: 'proposals',
        loadComponent: () =>
          import(
            './features/proposals/proposal-list/proposal-list.component'
          ).then((m) => m.ProposalListComponent),
      },
      {
        path: 'chat',
        loadComponent: () =>
          import('./features/chat/chat-list/chat-list.component').then(
            (m) => m.ChatListComponent
          ),
      },
      {
        path: 'chat/:conversationId',
        loadComponent: () =>
          import('./features/chat/chat-window/chat-window.component').then(
            (m) => m.ChatWindowComponent
          ),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import(
            './features/payments/payment-history/payment-history.component'
          ).then((m) => m.PaymentHistoryComponent),
      },
      {
        path: 'payments/:jobId',
        loadComponent: () =>
          import(
            './features/payments/escrow-payment/escrow-payment.component'
          ).then((m) => m.EscrowPaymentComponent),
      },
      {
        path: 'earnings',
        loadComponent: () =>
          import(
            './features/dashboard/hero-dashboard/hero-dashboard.component'
          ).then((m) => m.HeroDashboardComponent),
      },
    ],
  },
  {
    path: 'admin',
    component: DashboardLayoutComponent,
    canActivate: [authGuard, roleGuard(UserRole.ADMIN)],
    children: [
      {
        path: '',
        loadComponent: () =>
          import(
            './features/admin/admin-dashboard/admin-dashboard.component'
          ).then((m) => m.AdminDashboardComponent),
      },
      {
        path: 'users',
        loadComponent: () =>
          import(
            './features/admin/user-management/user-management.component'
          ).then((m) => m.UserManagementComponent),
      },
      {
        path: 'jobs',
        loadComponent: () =>
          import(
            './features/admin/job-moderation/job-moderation.component'
          ).then((m) => m.JobModerationComponent),
      },
      {
        path: 'payments',
        loadComponent: () =>
          import(
            './features/admin/payment-oversight/payment-oversight.component'
          ).then((m) => m.PaymentOversightComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
