import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  CreditCard,
  CircleCheck,
  Shield,
  ArrowLeft,
  LoaderCircle,
} from 'lucide-angular';
import { PaymentService } from '../payment.service';
import { NotificationService } from '../../../core/services/notification.service';
import { PaymentIntentResponse } from '../../../core/models';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-escrow-payment',
  standalone: true,
  imports: [LucideAngularModule, LoadingSpinnerComponent],
  template: `
    <div class="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (paymentSuccess()) {
        <!-- Success State -->
        <div class="rounded-lg border border-border bg-card p-8 text-center shadow-sm">
          <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <lucide-icon [img]="CircleCheck" [size]="32" class="text-green-600" />
          </div>
          <h2 class="mt-4 text-xl font-bold text-foreground">Payment Successful!</h2>
          <p class="mt-2 text-sm text-muted-foreground">
            Your payment of {{ formatCurrency(paymentIntent()!.amount, paymentIntent()!.currency) }}
            has been placed in escrow. The hero will receive payment once the job is completed.
          </p>
          <button (click)="goToJob()"
                  class="mt-6 rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
            Back to Job
          </button>
        </div>
      } @else if (paymentIntent()) {
        <!-- Payment Form -->
        <button (click)="goToJob()"
                class="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <lucide-icon [img]="ArrowLeft" [size]="16" />
          Back to Job
        </button>

        <h1 class="text-2xl font-bold text-foreground mb-6">Complete Payment</h1>

        <!-- Payment Summary Card -->
        <div class="rounded-lg border border-border bg-card p-6 shadow-sm mb-6">
          <h2 class="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <lucide-icon [img]="Shield" [size]="20" class="text-primary" />
            Escrow Payment Summary
          </h2>

          <div class="space-y-3">
            <div class="flex items-center justify-between text-sm">
              <span class="text-muted-foreground">Total Amount</span>
              <span class="font-semibold text-foreground">
                {{ formatCurrency(paymentIntent()!.amount, paymentIntent()!.currency) }}
              </span>
            </div>
            @if (paymentIntent()!.platformFee !== undefined) {
              <div class="flex items-center justify-between text-sm">
                <span class="text-muted-foreground">Platform Fee</span>
                <span class="text-muted-foreground">
                  -{{ formatCurrency(paymentIntent()!.platformFee!, paymentIntent()!.currency) }}
                </span>
              </div>
            }
            @if (paymentIntent()!.heroAmount !== undefined) {
              <div class="border-t border-border pt-3 flex items-center justify-between text-sm">
                <span class="text-muted-foreground">Hero Receives</span>
                <span class="font-semibold text-green-600">
                  {{ formatCurrency(paymentIntent()!.heroAmount!, paymentIntent()!.currency) }}
                </span>
              </div>
            }
          </div>

          <div class="mt-4 rounded-md bg-blue-50 p-3 text-xs text-blue-700">
            <lucide-icon [img]="Shield" [size]="14" class="inline-block mr-1" />
            Your payment is held securely in escrow until the job is completed.
          </div>
        </div>

        <!-- Stripe Elements Placeholder -->
        <div class="rounded-lg border border-border bg-card p-6 shadow-sm mb-6">
          <h2 class="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
            <lucide-icon [img]="CreditCard" [size]="20" class="text-primary" />
            Payment Details
          </h2>

          <div class="rounded-md border-2 border-dashed border-muted p-8 text-center text-sm text-muted-foreground">
            <lucide-icon [img]="CreditCard" [size]="32" class="mx-auto mb-2 opacity-30" />
            <p>Stripe Elements will be integrated here.</p>
            <p class="text-xs mt-1">Card number, expiry, and CVC fields</p>
          </div>
        </div>

        <!-- Pay Button -->
        <button (click)="onPay()"
                [disabled]="processing()"
                class="w-full rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
          @if (processing()) {
            <lucide-icon [img]="LoaderCircle" [size]="16" class="animate-spin" />
            Processing...
          } @else {
            <lucide-icon [img]="CreditCard" [size]="16" />
            Pay {{ formatCurrency(paymentIntent()!.amount, paymentIntent()!.currency) }}
          }
        </button>
      } @else if (error()) {
        <div class="rounded-lg border border-destructive/50 bg-destructive/10 p-6 text-center">
          <h2 class="text-lg font-semibold text-destructive">Payment Error</h2>
          <p class="mt-2 text-sm text-muted-foreground">{{ error() }}</p>
          <button (click)="goToJob()"
                  class="mt-4 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">
            Back to Job
          </button>
        </div>
      }
    </div>
  `,
})
export class EscrowPaymentComponent implements OnInit {
  private readonly paymentService = inject(PaymentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  readonly paymentIntent = signal<PaymentIntentResponse | null>(null);
  readonly loading = signal(true);
  readonly processing = signal(false);
  readonly paymentSuccess = signal(false);
  readonly error = signal<string | null>(null);

  private jobId = '';

  protected readonly CreditCard = CreditCard;
  protected readonly CircleCheck = CircleCheck;
  protected readonly Shield = Shield;
  protected readonly ArrowLeft = ArrowLeft;
  protected readonly LoaderCircle = LoaderCircle;

  async ngOnInit(): Promise<void> {
    this.jobId = this.route.snapshot.paramMap.get('jobId') ?? '';
    if (!this.jobId) {
      this.error.set('No job ID provided.');
      this.loading.set(false);
      return;
    }

    try {
      const intent = await firstValueFrom(this.paymentService.createPaymentIntent(this.jobId));
      this.paymentIntent.set(intent);
    } catch (err: any) {
      this.error.set(err?.error?.message ?? 'Failed to create payment intent.');
      this.notification.error('Failed to initialize payment.');
    } finally {
      this.loading.set(false);
    }
  }

  async onPay(): Promise<void> {
    this.processing.set(true);
    // NOTE: This is a mock confirmation. Real Stripe Elements integration
    // would use the clientSecret to confirm the payment via ngx-stripe.
    await new Promise(resolve => setTimeout(resolve, 1500));
    this.processing.set(false);
    this.paymentSuccess.set(true);
    this.notification.success('Payment completed successfully!');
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
}
