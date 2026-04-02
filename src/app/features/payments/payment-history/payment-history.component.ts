import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  Receipt,
  ArrowRight,
} from 'lucide-angular';
import { PaymentService } from '../payment.service';
import { JobService } from '../../jobs/job.service';
import { PaymentStatus } from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

type StatusFilter = 'ALL' | PaymentStatus;

interface PaymentRow {
  jobId: string;
  jobTitle: string;
  amount: number;
  platformFee: number;
  heroAmount: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
  customerName: string;
  heroName: string;
}

@Component({
  selector: 'app-payment-history',
  standalone: true,
  imports: [RouterLink, LucideAngularModule, BadgeComponent, LoadingSpinnerComponent, EmptyStateComponent, RelativeTimePipe],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-foreground">Payment History</h1>
        <p class="mt-1 text-sm text-muted-foreground">Track your payments and transactions</p>
      </div>

      <!-- Status Filter Tabs -->
      <div class="mb-6 flex gap-1 overflow-x-auto rounded-lg border border-border bg-muted/50 p-1">
        @for (tab of statusTabs; track tab.value) {
          <button (click)="onStatusFilter(tab.value)"
                  class="rounded-md px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors"
                  [class.bg-card]="activeFilter() === tab.value"
                  [class.text-foreground]="activeFilter() === tab.value"
                  [class.shadow-sm]="activeFilter() === tab.value"
                  [class.text-muted-foreground]="activeFilter() !== tab.value"
                  [class.hover:text-foreground]="activeFilter() !== tab.value">
            {{ tab.label }}
          </button>
        }
      </div>

      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (filteredPayments().length === 0) {
        <app-empty-state title="No payments found"
                         message="Payments will appear here once you complete transactions." />
      } @else {
        <!-- Desktop Table -->
        <div class="hidden md:block overflow-x-auto rounded-lg border border-border">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Date</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Job</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Amount</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Status</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Parties</th>
                <th class="px-4 py-3 text-right text-xs font-medium uppercase text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              @for (payment of filteredPayments(); track payment.jobId) {
                <tr class="bg-card hover:bg-muted/30 transition-colors">
                  <td class="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                    {{ payment.createdAt | relativeTime }}
                  </td>
                  <td class="px-4 py-3 text-sm font-medium text-foreground">{{ payment.jobTitle }}</td>
                  <td class="px-4 py-3 text-sm font-semibold text-foreground whitespace-nowrap">
                    {{ formatCurrency(payment.amount, payment.currency) }}
                  </td>
                  <td class="px-4 py-3">
                    <app-badge [label]="formatStatus(payment.status)" [variant]="statusVariant(payment.status)" />
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">
                    <div>{{ payment.customerName }}</div>
                    <div class="text-xs">to {{ payment.heroName }}</div>
                  </td>
                  <td class="px-4 py-3 text-right">
                    <a [routerLink]="['/jobs', payment.jobId]"
                       class="inline-flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                      View <lucide-icon [img]="ArrowRight" [size]="14" />
                    </a>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Mobile Card List -->
        <div class="md:hidden space-y-3">
          @for (payment of filteredPayments(); track payment.jobId) {
            <a [routerLink]="['/jobs', payment.jobId]"
               class="block rounded-lg border border-border bg-card p-4 shadow-sm hover:shadow-md transition-all">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0 flex-1">
                  <h3 class="text-sm font-semibold text-foreground truncate">{{ payment.jobTitle }}</h3>
                  <p class="text-xs text-muted-foreground mt-1">{{ payment.createdAt | relativeTime }}</p>
                </div>
                <div class="text-right shrink-0">
                  <p class="text-sm font-semibold text-foreground">
                    {{ formatCurrency(payment.amount, payment.currency) }}
                  </p>
                  <app-badge [label]="formatStatus(payment.status)" [variant]="statusVariant(payment.status)" />
                </div>
              </div>
              <div class="mt-2 text-xs text-muted-foreground">
                {{ payment.customerName }} to {{ payment.heroName }}
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
})
export class PaymentHistoryComponent implements OnInit {
  private readonly paymentService = inject(PaymentService);
  private readonly jobService = inject(JobService);

  readonly payments = signal<PaymentRow[]>([]);
  readonly loading = signal(true);
  readonly activeFilter = signal<StatusFilter>('ALL');

  readonly filteredPayments = computed(() => {
    const filter = this.activeFilter();
    if (filter === 'ALL') return this.payments();
    return this.payments().filter(p => p.status === filter);
  });

  readonly statusTabs: { label: string; value: StatusFilter }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Pending', value: PaymentStatus.PENDING },
    { label: 'Escrow Held', value: PaymentStatus.ESCROW_HELD },
    { label: 'Released', value: PaymentStatus.RELEASED },
    { label: 'Refunded', value: PaymentStatus.REFUNDED },
  ];

  protected readonly Receipt = Receipt;
  protected readonly ArrowRight = ArrowRight;

  async ngOnInit(): Promise<void> {
    try {
      // Load user's jobs and extract payment info from each
      const jobsPage = await firstValueFrom(this.jobService.getMyJobs(undefined, 0, 100));
      const rows: PaymentRow[] = [];

      for (const job of jobsPage.content) {
        try {
          const payment = await firstValueFrom(this.paymentService.getPaymentForJob(job.id));
          rows.push({
            jobId: job.id,
            jobTitle: job.title,
            amount: payment.amount,
            platformFee: payment.platformFee,
            heroAmount: payment.heroAmount,
            currency: payment.currency,
            status: payment.status,
            createdAt: payment.createdAt,
            customerName: payment.customer
              ? `${payment.customer.firstName} ${payment.customer.lastName}`
              : 'Unknown',
            heroName: payment.hero
              ? `${payment.hero.firstName} ${payment.hero.lastName}`
              : 'Unassigned',
          });
        } catch {
          // Job may not have a payment yet, skip
        }
      }

      this.payments.set(rows);
    } catch {
      // If jobs can't be loaded, payments stay empty
    } finally {
      this.loading.set(false);
    }
  }

  onStatusFilter(status: StatusFilter): void {
    this.activeFilter.set(status);
  }

  formatCurrency(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount / 100);
  }

  formatStatus(status: PaymentStatus): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  statusVariant(status: PaymentStatus): 'default' | 'success' | 'warning' | 'danger' | 'info' {
    switch (status) {
      case PaymentStatus.RELEASED: return 'success';
      case PaymentStatus.ESCROW_HELD: return 'info';
      case PaymentStatus.PENDING: return 'warning';
      case PaymentStatus.REFUNDED: return 'default';
      case PaymentStatus.FAILED: return 'danger';
      default: return 'default';
    }
  }
}
