import { Component, inject, input, output, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import {
  LucideAngularModule,
  Send,
} from 'lucide-angular';
import { ReviewService } from '../review.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ReviewResponse } from '../../../core/models';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-review-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LucideAngularModule,
    StarRatingComponent,
  ],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()" class="rounded-lg border border-border bg-card p-6">
      <h3 class="text-lg font-semibold text-foreground mb-4">Leave a Review</h3>

      <!-- Star rating -->
      <div class="mb-4">
        <label class="mb-1.5 block text-sm font-medium text-foreground">Rating</label>
        <app-star-rating
          [value]="ratingValue()"
          [readonly]="false"
          size="lg"
          (ratingChange)="onRatingChange($event)" />
        @if (form.get('rating')?.touched && form.get('rating')?.hasError('required')) {
          <p class="mt-1 text-xs text-destructive">Please select a rating.</p>
        }
        @if (form.get('rating')?.touched && form.get('rating')?.hasError('min')) {
          <p class="mt-1 text-xs text-destructive">Rating must be at least 1.</p>
        }
      </div>

      <!-- Comment -->
      <div class="mb-4">
        <label for="comment" class="mb-1.5 block text-sm font-medium text-foreground">Comment (optional)</label>
        <textarea
          id="comment"
          formControlName="comment"
          rows="4"
          placeholder="Share your experience working with this hero..."
          class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary resize-none"
        ></textarea>
      </div>

      <!-- Submit -->
      <div class="flex justify-end">
        <button
          type="submit"
          [disabled]="form.invalid || submitting()"
          class="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
          @if (submitting()) {
            Submitting...
          } @else {
            <lucide-icon [img]="SendIcon" [size]="16" />
            Submit Review
          }
        </button>
      </div>
    </form>
  `,
})
export class ReviewFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly reviewService = inject(ReviewService);
  private readonly notifications = inject(NotificationService);

  readonly jobId = input.required<string>();
  readonly reviewCreated = output<ReviewResponse>();

  readonly SendIcon = Send;

  readonly submitting = signal(false);
  readonly ratingValue = signal(0);

  readonly form = this.fb.group({
    rating: [0, [Validators.required, Validators.min(1), Validators.max(5)]],
    comment: [''],
  });

  onRatingChange(value: number): void {
    this.ratingValue.set(value);
    this.form.patchValue({ rating: value });
    this.form.get('rating')?.markAsTouched();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    const { rating, comment } = this.form.getRawValue();

    this.reviewService.createReview(this.jobId(), {
      rating: rating!,
      comment: comment || undefined,
    }).subscribe({
      next: (review) => {
        this.submitting.set(false);
        this.notifications.success('Review submitted successfully!');
        this.reviewCreated.emit(review);
        this.form.reset({ rating: 0, comment: '' });
        this.ratingValue.set(0);
      },
      error: () => {
        this.submitting.set(false);
        this.notifications.error('Failed to submit review. Please try again.');
      },
    });
  }
}
