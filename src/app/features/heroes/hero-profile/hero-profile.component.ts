import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  MapPin,
  Briefcase,
  Calendar,
} from 'lucide-angular';
import { HeroService } from '../hero.service';
import { HeroProfileResponse } from '../../../core/models';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ReviewListComponent } from '../../reviews/review-list/review-list.component';

@Component({
  selector: 'app-hero-profile',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    AvatarComponent,
    StarRatingComponent,
    LoadingSpinnerComponent,
    ReviewListComponent,
  ],
  template: `
    @if (loading()) {
      <app-loading-spinner [fullPage]="true" />
    } @else if (hero()) {
      <div class="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <a routerLink="/heroes" class="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 inline-block">
          &larr; Back to Heroes
        </a>

        <!-- Hero header -->
        <div class="rounded-lg border border-border bg-card p-6 sm:p-8">
          <div class="flex flex-col sm:flex-row items-start gap-6">
            <app-avatar [src]="hero()!.avatarUrl" [name]="hero()!.firstName + ' ' + hero()!.lastName" size="lg" />
            <div class="flex-1 min-w-0">
              <h1 class="text-2xl font-bold text-foreground">
                {{ hero()!.firstName }} {{ hero()!.lastName }}
              </h1>
              <p class="mt-1 text-lg text-muted-foreground">{{ hero()!.headline }}</p>
              <div class="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span class="flex items-center gap-1.5">
                  <lucide-icon [img]="MapPinIcon" [size]="16" />
                  {{ hero()!.city }}, {{ hero()!.province }}
                </span>
                <span class="flex items-center gap-1.5">
                  <lucide-icon [img]="CalendarIcon" [size]="16" />
                  Member since {{ memberSince }}
                </span>
              </div>
              @if (hero()!.hourlyRate) {
                <div class="mt-3">
                  <span class="text-2xl font-bold text-foreground">&euro;{{ hero()!.hourlyRate }}</span>
                  <span class="text-muted-foreground">/hr</span>
                </div>
              }
            </div>
          </div>

          <!-- Stats row -->
          <div class="mt-6 grid grid-cols-3 gap-4 rounded-lg bg-muted/50 p-4">
            <div class="text-center">
              <app-star-rating [value]="hero()!.averageRating" [readonly]="true" size="sm" />
              <p class="mt-1 text-sm text-muted-foreground">{{ hero()!.averageRating.toFixed(1) }} avg</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-foreground">{{ hero()!.totalReviews }}</p>
              <p class="text-sm text-muted-foreground">Reviews</p>
            </div>
            <div class="text-center">
              <p class="text-2xl font-bold text-foreground">{{ hero()!.completedJobs }}</p>
              <p class="text-sm text-muted-foreground">Completed Jobs</p>
            </div>
          </div>
        </div>

        <!-- Bio -->
        @if (hero()!.bio) {
          <div class="mt-6 rounded-lg border border-border bg-card p-6">
            <h2 class="text-lg font-semibold text-foreground">About</h2>
            <p class="mt-3 text-muted-foreground whitespace-pre-line">{{ hero()!.bio }}</p>
          </div>
        }

        <!-- Skills -->
        @if (hero()!.skills && hero()!.skills!.length > 0) {
          <div class="mt-6 rounded-lg border border-border bg-card p-6">
            <h2 class="text-lg font-semibold text-foreground">Skills</h2>
            <div class="mt-3 flex flex-wrap gap-2">
              @for (skill of hero()!.skills!; track skill.id) {
                <span class="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                  {{ skill.name }}
                </span>
              }
            </div>
          </div>
        }

        <!-- Reviews -->
        <div class="mt-6">
          <h2 class="mb-4 text-lg font-semibold text-foreground">
            Reviews ({{ hero()!.totalReviews }})
          </h2>
          <app-review-list [heroId]="heroId" />
        </div>
      </div>
    } @else {
      <div class="flex flex-col items-center justify-center py-20 text-center">
        <h2 class="text-xl font-semibold text-foreground">Hero not found</h2>
        <p class="mt-2 text-muted-foreground">This profile does not exist or has been removed.</p>
      </div>
    }
  `,
})
export class HeroProfileComponent implements OnInit {
  private readonly heroService = inject(HeroService);
  private readonly route = inject(ActivatedRoute);

  readonly MapPinIcon = MapPin;
  readonly BriefcaseIcon = Briefcase;
  readonly CalendarIcon = Calendar;

  readonly hero = signal<HeroProfileResponse | null>(null);
  readonly loading = signal(true);
  heroId = '';
  memberSince = '';

  ngOnInit(): void {
    this.heroId = this.route.snapshot.paramMap.get('heroId') ?? '';
    if (this.heroId) {
      this.heroService.getHeroProfile(this.heroId).subscribe({
        next: (profile) => {
          this.hero.set(profile);
          this.memberSince = new Date(profile.createdAt).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric',
          });
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
    } else {
      this.loading.set(false);
    }
  }
}
