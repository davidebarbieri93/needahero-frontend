import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  DollarSign,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-angular';
import { AdminService } from '../admin.service';
import { PaymentResponse, PaymentStatus } from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-payment-oversight',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, BadgeComponent, LoadingSpinnerComponent, EmptyStateComponent, ConfirmDialogComponent, RelativeTimePipe],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-foreground flex items-center gap-2">
          <lucide-icon [img]="DollarSignIcon" [size]="24" class="text-primary" />
          Payment Oversight
        </h1>
        <p class="mt-1 text-sm text-muted-foreground">
          {{ totalElements() }} payments total
        </p>
      </div>

      <!-- Status Filter -->
      <div class="mb-6">
        <select [ngModel]="statusFilter()"
                (ngModelChange)="onStatusFilter($event)"
                class="rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="ESCROW_HELD">Escrow Held</option>
          <option value="RELEASED">Released</option>
          <option value="REFUNDED">Refunded</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (payments().length === 0) {
        <app-empty-state title="No payments found" message="Try adjusting your filter criteria." />
      } @else {
        <!-- Table -->
        <div class="overflow-x-auto rounded-lg border border-border">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Job</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Customer</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Hero</th>
                <th class="px-4 py-3 text-right text-xs font-medium uppercase text-muted-foreground">Amount</th>
                <th class="px-4 py-3 text-right text-xs font-medium uppercase text-muted-foreground">Fee</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Status</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Date</th>
                <th class="px-4 py-3 text-right text-xs font-medium uppercase text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              @for (payment of payments(); track payment.id) {
                <tr class="bg-card hover:bg-muted/30 transition-colors">
                  <td class="px-4 py-3">
                    <span class="text-sm font-medium text-foreground font-mono text-xs"
                          title="{{ payment.jobId }}">
                      {{ payment.jobId.substring(0, 8) }}...
                    </span>
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">
                    @if (payment.customer) {
                      {{ payment.customer.firstName }} {{ payment.customer.lastName }}
                    } @else {
                      <span class="italic">Unknown</span>
                    }
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">
                    @if (payment.hero) {
                      {{ payment.hero.firstName }} {{ payment.hero.lastName }}
                    } @else {
                      <span class="italic">Unassigned</span>
                    }
                  </td>
                  <td class="px-4 py-3 text-sm font-semibold text-foreground text-right whitespace-nowrap">
                    {{ formatCurrency(payment.amount, payment.currency) }}
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground text-right whitespace-nowrap">
                    {{ formatCurrency(payment.platformFee, payment.currency) }}
                  </td>
                  <td class="px-4 py-3">
                    <app-badge [label]="formatStatus(payment.status)" [variant]="statusVariant(payment.status)" />
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                    {{ payment.createdAt | relativeTime }}
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center justify-end gap-2">
                      @if (payment.status === EscrowHeld || payment.status === Released) {
                        <button (click)="confirmRefund(payment)"
                                class="inline-flex items-center gap-1 rounded-md border border-input px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
                                title="Refund">
                          <lucide-icon [img]="RotateCcwIcon" [size]="14" />
                          Refund
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        @if (totalPages() > 1) {
          <div class="mt-6 flex items-center justify-between">
            <p class="text-sm text-muted-foreground">
              Showing {{ pageStart() }}-{{ pageEnd() }} of {{ totalElements() }}
            </p>
            <div class="flex items-center gap-2">
              <button (click)="goToPage(currentPage() - 1)"
                      [disabled]="currentPage() === 0"
                      class="rounded-md border border-input p-2 text-sm disabled:opacity-50 hover:bg-muted transition-colors">
                <lucide-icon [img]="ChevronLeftIcon" [size]="16" />
              </button>
              <span class="text-sm text-muted-foreground">
                Page {{ currentPage() + 1 }} of {{ totalPages() }}
              </span>
              <button (click)="goToPage(currentPage() + 1)"
                      [disabled]="currentPage() >= totalPages() - 1"
                      class="rounded-md border border-input p-2 text-sm disabled:opacity-50 hover:bg-muted transition-colors">
                <lucide-icon [img]="ChevronRightIcon" [size]="16" />
              </button>
            </div>
          </div>
        }
      }

      <!-- Refund Confirm Dialog -->
      <app-confirm-dialog
        [open]="showRefundDialog()"
        title="Refund Payment"
        [message]="'Are you sure you want to refund ' + (paymentToRefund() ? formatCurrency(paymentToRefund()!.amount, paymentToRefund()!.currency) : '') + '? This will return the funds to the customer.'"
        confirmLabel="Refund"
        [destructive]="true"
        (confirm)="onRefund()"
        (cancel)="showRefundDialog.set(false)"
      />
    </div>
  `,
})
export class PaymentOversightComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly notification = inject(NotificationService);

  readonly payments = signal<PaymentResponse[]>([]);
  readonly loading = signal(true);
  readonly statusFilter = signal('');
  readonly currentPage = signal(0);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly pageSize = 20;

  readonly showRefundDialog = signal(false);
  readonly paymentToRefund = signal<PaymentResponse | null>(null);

  readonly pageStart = computed(() => this.currentPage() * this.pageSize + 1);
  readonly pageEnd = computed(() => Math.min((this.currentPage() + 1) * this.pageSize, this.totalElements()));

  readonly EscrowHeld = PaymentStatus.ESCROW_HELD;
  readonly Released = PaymentStatus.RELEASED;

  protected readonly DollarSignIcon = DollarSign;
  protected readonly ChevronLeftIcon = ChevronLeft;
  protected readonly ChevronRightIcon = ChevronRight;
  protected readonly RotateCcwIcon = RotateCcw;

  async ngOnInit(): Promise<void> {
    await this.loadPayments();
  }

  async loadPayments(): Promise<void> {
    this.loading.set(true);
    try {
      const status = this.statusFilter() || undefined;
      const result = await firstValueFrom(
        this.adminService.listPayments(status, this.currentPage(), this.pageSize)
      );
      this.payments.set(result.content);
      this.totalElements.set(result.totalElements);
      this.totalPages.set(result.totalPages);
    } catch {
      this.payments.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  onStatusFilter(status: string): void {
    this.statusFilter.set(status);
    this.currentPage.set(0);
    this.loadPayments();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadPayments();
  }

  confirmRefund(payment: PaymentResponse): void {
    this.paymentToRefund.set(payment);
    this.showRefundDialog.set(true);
  }

  async onRefund(): Promise<void> {
    const payment = this.paymentToRefund();
    if (!payment) return;

    this.showRefundDialog.set(false);
    try {
      await firstValueFrom(this.adminService.refundPayment(payment.id));
      this.notification.success('Payment has been refunded successfully.');
      await this.loadPayments();
    } catch (err: any) {
      this.notification.error(err?.error?.message ?? 'Failed to refund payment.');
    } finally {
      this.paymentToRefund.set(null);
    }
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
