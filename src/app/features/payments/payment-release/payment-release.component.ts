import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  CircleCheck,
  Shield,
  ArrowLeft,
  LoaderCircle,
  CircleAlert,
} from 'lucide-angular';
import { PaymentService } from '../payment.service';
import { JobService } from '../../jobs/job.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PaymentResponse, PaymentStatus } from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-payment-release',
  standalone: true,
  imports: [LucideAngularModule, BadgeComponent, LoadingSpinnerComponent, ConfirmDialogComponent],
  template: `
    <div class="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (released()) {
        <!-- Success State -->
        <div class="rounded-lg border border-border bg-card p-8 text-center shadow-sm">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <lucide-icon [img]="CircleCheck" [size]="32" class="text-green-600" />
          </div>
          <h2 class="mt-4 text-xl font-bold text-foreground">Payment Released!</h2>
          <p class="mt-2 text-sm text-muted-foreground">
            The payment of {{ formatCurrency(payment()!.heroAmount, payment()!.currency) }}
            has been released to the hero. Thank you for using Need a Hero!
          </p>
          <button (click)="goToJob()"
                  class="mt-6 rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            Back to Job
          </button>
        </div>
      } @else if (payment()) {
        <button (click)="goToJob()"
                class="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <lucide-icon [img]="ArrowLeft" [size]="16" />
          Back to Job
        </button>

        <h1 class="text-2xl font-bold text-foreground mb-6">Release Payment</h1>

        <!-- Payment Summary -->
        <div class="rounded-lg border border-border bg-card p-6 shadow-sm mb-6">
          <h2 class="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <lucide-icon [img]="Shield" [size]="20" class="text-primary" />
            Payment Summary
          </h2>

          <div class="space-y-3">
            <div class="flex items-center justify-between text-sm">
              <span class="text-muted-foreground">Payment ID</span>
              <span class="font-mono text-xs text-muted-foreground">{{ payment()!.id }}</span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-muted-foreground">Total Amount</span>
              <span class="font-semibold text-foreground">
                {{ formatCurrency(payment()!.amount, payment()!.currency) }}
              </span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-muted-foreground">Platform Fee</span>
              <span class="text-muted-foreground">
                -{{ formatCurrency(payment()!.platformFee, payment()!.currency) }}
              </span>
            </div>
            <div class="border-t border-border pt-3 flex items-center justify-between text-sm">
              <span class="text-muted-foreground">Hero Receives</span>
              <span class="font-semibold text-green-600">
                {{ formatCurrency(payment()!.heroAmount, payment()!.currency) }}
              </span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-muted-foreground">Status</span>
              <app-badge [label]="formatStatus(payment()!.status)" [variant]="statusVariant(payment()!.status)" />
            </div>
            @if (payment()!.hero) {
              <div class="flex items-center justify-between text-sm">
                <span class="text-muted-foreground">Hero</span>
                <span class="text-foreground">
                  {{ payment()!.hero!.firstName }} {{ payment()!.hero!.lastName }}
                </span>
              </div>
            }
          </div>
        </div>

        <!-- Confirmation Message -->
        <div class="rounded-lg border border-yellow-200 bg-yellow-50 p-4 mb-6">
          <div class="flex gap-3">
            <lucide-icon [img]="CircleAlert" [size]="20" class="text-yellow-600 shrink-0 mt-0.5" />
            <div>
              <h3 class="text-sm font-semibold text-yellow-800">Confirm Release</h3>
              <p class="mt-1 text-sm text-yellow-700">
                By releasing this payment, you confirm the job has been completed satisfactorily.
                This action cannot be undone. The hero will receive
                {{ formatCurrency(payment()!.heroAmount, payment()!.currency) }}.
              </p>
            </div>
          </div>
        </div>

        <!-- Release Button -->
        @if (payment()!.status === EscrowHeld) {
          <button (click)="showConfirm.set(true)"
                  [disabled]="releasing()"
                  class="w-full rounded-md bg-green-600 px-6 py-3 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
            @if (releasing()) {
              <lucide-icon [img]="LoaderCircle" [size]="16" class="animate-spin" />
              Releasing...
            } @else {
              <lucide-icon [img]="CircleCheck" [size]="16" />
              Release Payment
            }
          </button>
        } @else {
          <div class="rounded-md bg-muted p-4 text-center text-sm text-muted-foreground">
            Payment can only be released when it is in escrow.
          </div>
        }
      } @else if (error()) {
        <div class="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
          <h2 class="text-lg font-semibold text-destructive">Error</h2>
          <p class="mt-2 text-sm text-muted-foreground">{{ error() }}</p>
          <button (click)="goToJob()"
                  class="mt-4 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">
            Back to Job
          </button>
        </div>
      }

      <!-- Confirm Dialog -->
      <app-confirm-dialog
        [open]="showConfirm()"
        title="Release Payment"
        [message]="'Are you sure you want to release ' + (payment() ? formatCurrency(payment()!.heroAmount, payment()!.currency) : '') + ' to the hero? This action cannot be undone.'"
        confirmLabel="Release Payment"
        (confirm)="onRelease()"
        (cancel)="showConfirm.set(false)"
      />
    </div>
  `,
})
export class PaymentReleaseComponent implements OnInit {
  private readonly paymentService = inject(PaymentService);
  private readonly jobService = inject(JobService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  readonly payment = signal<PaymentResponse | null>(null);
  readonly loading = signal(true);
  readonly releasing = signal(false);
  readonly released = signal(false);
  readonly showConfirm = signal(false);
  readonly error = signal<string | null>(null);

  readonly EscrowHeld = PaymentStatus.ESCROW_HELD;

  private jobId = '';

  protected readonly CircleCheck = CircleCheck;
  protected readonly Shield = Shield;
  protected readonly ArrowLeft = ArrowLeft;
  protected readonly LoaderCircle = LoaderCircle;
  protected readonly CircleAlert = CircleAlert;

  async ngOnInit(): Promise<void> {
    this.jobId = this.route.snapshot.paramMap.get('jobId') ?? '';
    if (!this.jobId) {
      this.error.set('No job ID provided.');
      this.loading.set(false);
      return;
    }

    try {
      const payment = await firstValueFrom(this.paymentService.getPaymentForJob(this.jobId));
      this.payment.set(payment);
    } catch (err: any) {
      this.error.set(err?.error?.message ?? 'Failed to load payment details.');
      this.notification.error('Failed to load payment.');
    } finally {
      this.loading.set(false);
    }
  }

  async onRelease(): Promise<void> {
    this.showConfirm.set(false);
    this.releasing.set(true);

    try {
      await firstValueFrom(this.jobService.completeJob(this.jobId));
      this.released.set(true);
      this.notification.success('Payment released successfully!');
    } catch (err: any) {
      this.notification.error(err?.error?.message ?? 'Failed to release payment.');
    } finally {
      this.releasing.set(false);
    }
  }

  goToJob(): void {
    this.router.navigate(['/jobs', this.jobId]);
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
