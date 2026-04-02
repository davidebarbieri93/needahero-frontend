import { Component, inject, input, signal, OnInit, OnChanges } from '@angular/core';
import {
  LucideAngularModule,
  MessageSquare,
} from 'lucide-angular';
import { ReviewService } from '../review.service';
import { ReviewResponse } from '../../../core/models';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-review-list',
  standalone: true,
  imports: [
    LucideAngularModule,
    AvatarComponent,
    StarRatingComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    RelativeTimePipe,
  ],
  template: `
    @if (loading() && reviews().length === 0) {
      <app-loading-spinner [fullPage]="false" />
    } @else if (reviews().length === 0) {
      <app-empty-state
        title="No reviews yet"
        message="This hero hasn't received any reviews yet." />
    } @else {
      <div class="space-y-4">
        @for (review of reviews(); track review.id) {
          <div class="rounded-lg border border-border bg-card p-5">
            <div class="flex items-start gap-3">
              <app-avatar
                [src]="review.reviewer.avatarUrl"
                [name]="review.reviewer.firstName + ' ' + review.reviewer.lastName"
                size="sm" />
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-2">
                  <p class="text-sm font-medium text-foreground">
                    {{ review.reviewer.firstName }} {{ review.reviewer.lastName }}
                  </p>
                  <span class="text-xs text-muted-foreground shrink-0">
                    {{ review.createdAt | relativeTime }}
                  </span>
                </div>
                <div class="mt-1">
                  <app-star-rating [value]="review.rating" [readonly]="true" size="sm" />
                </div>
                @if (review.jobTitle) {
                  <p class="mt-1 text-xs text-muted-foreground">
                    For: {{ review.jobTitle }}
                  </p>
                }
                @if (review.comment) {
                  <p class="mt-2 text-sm text-muted-foreground">{{ review.comment }}</p>
                }
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Load more -->
      @if (!isLastPage()) {
        <div class="mt-6 text-center">
          <button
            (click)="loadMore()"
            [disabled]="loading()"
            class="rounded-md border border-border px-6 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50">
            @if (loading()) {
              Loading...
            } @else {
              <lucide-icon [img]="MessageIcon" [size]="16" class="inline mr-1.5" />
              Load more reviews
            }
          </button>
        </div>
      }
    }
  `,
})
export class ReviewListComponent implements OnInit, OnChanges {
  private readonly reviewService = inject(ReviewService);

  readonly heroId = input.required<string>();

  readonly MessageIcon = MessageSquare;

  readonly reviews = signal<ReviewResponse[]>([]);
  readonly loading = signal(false);
  readonly isLastPage = signal(false);
  private currentPage = 0;
  private readonly pageSize = 5;

  ngOnInit(): void {
    this.loadReviews();
  }

  ngOnChanges(): void {
    this.reviews.set([]);
    this.currentPage = 0;
    this.isLastPage.set(false);
    this.loadReviews();
  }

  loadMore(): void {
    this.currentPage++;
    this.loadReviews();
  }

  private loadReviews(): void {
    const id = this.heroId();
    if (!id) return;

    this.loading.set(true);
    this.reviewService.getHeroReviews(id, this.currentPage, this.pageSize).subscribe({
      next: (res) => {
        if (this.currentPage === 0) {
          this.reviews.set(res.content);
        } else {
          this.reviews.update((prev) => [...prev, ...res.content]);
        }
        this.isLastPage.set(res.last);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
