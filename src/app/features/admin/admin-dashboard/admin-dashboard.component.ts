import { Component, inject, OnInit, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  LucideIconData,
  Users,
  Shield,
  UserCheck,
  Briefcase,
  FolderOpen,
  CirclePlay,
  CircleCheck,
  Banknote,
  DollarSign,
  TrendingUp,
} from 'lucide-angular';
import { AdminService } from '../admin.service';
import { AdminDashboardResponse } from '../../../core/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

interface StatCard {
  label: string;
  value: number;
  icon: LucideIconData;
  color: string;
  format?: 'number' | 'currency';
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [LoadingSpinnerComponent, LucideAngularModule],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p class="mt-1 text-sm text-muted-foreground">Platform overview and metrics</p>
      </div>

      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (error()) {
        <div class="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
          <h2 class="text-lg font-semibold text-destructive">Error Loading Dashboard</h2>
          <p class="mt-2 text-sm text-muted-foreground">{{ error() }}</p>
          <button (click)="loadDashboard()"
                  class="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            Retry
          </button>
        </div>
      } @else {
        <!-- User Stats -->
        <h2 class="text-lg font-semibold text-foreground mb-4">Users</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          @for (card of userCards(); track card.label) {
            <div class="rounded-lg border border-border bg-card p-5 shadow-sm">
              <div class="flex items-center gap-4">
                <div class="flex h-12 w-12 items-center justify-center rounded-lg" [class]="card.color">
                  <lucide-icon [img]="card.icon" [size]="24" />
                </div>
                <div>
                  <p class="text-sm text-muted-foreground">{{ card.label }}</p>
                  <p class="text-2xl font-bold text-foreground">{{ formatValue(card) }}</p>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Job Stats -->
        <h2 class="text-lg font-semibold text-foreground mb-4">Jobs</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          @for (card of jobCards(); track card.label) {
            <div class="rounded-lg border border-border bg-card p-5 shadow-sm">
              <div class="flex items-center gap-4">
                <div class="flex h-12 w-12 items-center justify-center rounded-lg" [class]="card.color">
                  <lucide-icon [img]="card.icon" [size]="24" />
                </div>
                <div>
                  <p class="text-sm text-muted-foreground">{{ card.label }}</p>
                  <p class="text-2xl font-bold text-foreground">{{ formatValue(card) }}</p>
                </div>
              </div>
            </div>
          }
        </div>

        <!-- Revenue Stats -->
        <h2 class="text-lg font-semibold text-foreground mb-4">Revenue</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          @for (card of revenueCards(); track card.label) {
            <div class="rounded-lg border border-border bg-card p-5 shadow-sm">
              <div class="flex items-center gap-4">
                <div class="flex h-12 w-12 items-center justify-center rounded-lg" [class]="card.color">
                  <lucide-icon [img]="card.icon" [size]="24" />
                </div>
                <div>
                  <p class="text-sm text-muted-foreground">{{ card.label }}</p>
                  <p class="text-2xl font-bold text-foreground">{{ formatValue(card) }}</p>
                </div>
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  private readonly adminService = inject(AdminService);

  readonly dashboard = signal<AdminDashboardResponse | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly userCards = signal<StatCard[]>([]);
  readonly jobCards = signal<StatCard[]>([]);
  readonly revenueCards = signal<StatCard[]>([]);

  // Lucide icons
  private readonly iconUsers = Users;
  private readonly iconShield = Shield;
  private readonly iconUserCheck = UserCheck;
  private readonly iconBriefcase = Briefcase;
  private readonly iconFolderOpen = FolderOpen;
  private readonly iconCirclePlay = CirclePlay;
  private readonly iconCircleCheck = CircleCheck;
  private readonly iconBanknote = Banknote;
  private readonly iconDollarSign = DollarSign;
  private readonly iconTrendingUp = TrendingUp;

  async ngOnInit(): Promise<void> {
    await this.loadDashboard();
  }

  async loadDashboard(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.adminService.getDashboard());
      this.dashboard.set(data);

      this.userCards.set([
        { label: 'Total Users', value: data.totalUsers, icon: this.iconUsers, color: 'bg-blue-100 text-blue-600' },
        { label: 'Heroes', value: data.totalHeroes, icon: this.iconShield, color: 'bg-purple-100 text-purple-600' },
        { label: 'Customers', value: data.totalCustomers, icon: this.iconUserCheck, color: 'bg-green-100 text-green-600' },
      ]);

      this.jobCards.set([
        { label: 'Total Jobs', value: data.totalJobs, icon: this.iconBriefcase, color: 'bg-slate-100 text-slate-600' },
        { label: 'Open Jobs', value: data.openJobs, icon: this.iconFolderOpen, color: 'bg-blue-100 text-blue-600' },
        { label: 'In Progress', value: data.inProgressJobs, icon: this.iconCirclePlay, color: 'bg-yellow-100 text-yellow-600' },
        { label: 'Completed', value: data.completedJobs, icon: this.iconCircleCheck, color: 'bg-green-100 text-green-600' },
      ]);

      this.revenueCards.set([
        { label: 'Total Payments', value: data.totalPayments, icon: this.iconBanknote, color: 'bg-slate-100 text-slate-600' },
        { label: 'Total Revenue', value: data.totalRevenue, icon: this.iconDollarSign, color: 'bg-green-100 text-green-600', format: 'currency' },
        { label: 'Platform Fees', value: data.totalPlatformFees, icon: this.iconTrendingUp, color: 'bg-emerald-100 text-emerald-600', format: 'currency' },
      ]);
    } catch (err: any) {
      this.error.set(err?.error?.message ?? 'Failed to load dashboard data.');
    } finally {
      this.loading.set(false);
    }
  }

  formatValue(card: StatCard): string {
    if (card.format === 'currency') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 0,
      }).format(card.value / 100);
    }
    return card.value.toLocaleString();
  }
}
