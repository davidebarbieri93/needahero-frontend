import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search,
  SlidersHorizontal,
  MapPin,
  Clock,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-angular';
import { JobListStore } from '../job-list.store';
import { CategoryService } from '../category.service';
import { BreakpointService } from '../../../core/services/breakpoint.service';
import { CategoryResponse, JobFilters } from '../../../core/models';
import { PriceDisplayComponent } from '../../../shared/components/price-display/price-display.component';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [
    RouterLink,
    NgTemplateOutlet,
    FormsModule,
    LucideAngularModule,
    PriceDisplayComponent,
    BadgeComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    RelativeTimePipe,
  ],
  template: `
    <!-- Search Bar -->
    <div class="border-b border-border bg-card">
      <div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <form (submit)="onSearch($event)" class="flex gap-3">
          <div class="relative flex-1">
            <lucide-icon
              [img]="SearchIcon"
              [size]="20"
              class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              [(ngModel)]="searchQuery"
              name="search"
              placeholder="Search jobs by title, description..."
              class="w-full rounded-lg border border-input bg-background py-2.5 pl-10 pr-4 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
          <button
            type="submit"
            class="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
          >
            <lucide-icon [img]="SearchIcon" [size]="16" />
            Search
          </button>

          @if (breakpoint.isMobile() || breakpoint.isTablet()) {
            <button
              type="button"
              (click)="mobileFiltersOpen.set(true)"
              class="rounded-lg border border-border bg-card px-3 py-2.5 hover:bg-muted transition-colors"
            >
              <lucide-icon [img]="SlidersIcon" [size]="20" class="text-muted-foreground" />
            </button>
          }
        </form>
      </div>
    </div>

    <div class="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div class="flex gap-8">
        <!-- Desktop Sidebar Filters -->
        @if (breakpoint.isDesktop()) {
          <aside class="w-[280px] shrink-0">
            <div class="sticky top-6 rounded-xl border border-border bg-card p-5 shadow-sm">
              <h2 class="mb-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Filters</h2>
              <ng-container *ngTemplateOutlet="filterPanel" />
            </div>
          </aside>
        }

        <!-- Mobile Slide-Out Panel -->
        @if ((breakpoint.isMobile() || breakpoint.isTablet()) && mobileFiltersOpen()) {
          <div class="fixed inset-0 z-50">
            <div class="fixed inset-0 bg-black/50 backdrop-blur-sm" (click)="mobileFiltersOpen.set(false)"></div>
            <div class="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col bg-card shadow-xl">
              <div class="flex items-center justify-between border-b border-border px-5 py-4">
                <h2 class="text-lg font-semibold text-foreground">Filters</h2>
                <button
                  type="button"
                  (click)="mobileFiltersOpen.set(false)"
                  class="rounded-md p-1.5 hover:bg-muted transition-colors"
                >
                  <lucide-icon [img]="XIcon" [size]="20" />
                </button>
              </div>
              <div class="flex-1 overflow-y-auto p-5">
                <ng-container *ngTemplateOutlet="filterPanel" />
              </div>
              <div class="border-t border-border p-5">
                <button
                  type="button"
                  (click)="applyFilters(); mobileFiltersOpen.set(false)"
                  class="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        }

        <!-- Job Cards Grid -->
        <div class="flex-1 min-w-0">
          <div class="mb-4 flex items-center justify-between">
            <p class="text-sm text-muted-foreground">
              {{ store.pagination().totalElements }} job{{ store.pagination().totalElements !== 1 ? 's' : '' }} found
            </p>
          </div>

          @if (store.loading()) {
            <app-loading-spinner [fullPage]="true" />
          } @else if (!store.hasJobs()) {
            <app-empty-state
              title="No jobs found"
              message="Try adjusting your search or filters to find what you're looking for."
            >
              <button
                type="button"
                (click)="clearFilters()"
                class="mt-4 rounded-lg border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
              >
                Clear all filters
              </button>
            </app-empty-state>
          } @else {
            <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
              @for (job of store.jobs(); track job.id) {
                <a
                  [routerLink]="['/jobs', job.id]"
                  class="group block rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all"
                >
                  <!-- Category label -->
                  <span class="text-xs font-semibold uppercase tracking-wide text-primary">
                    {{ job.category.name }}
                  </span>

                  <!-- Title -->
                  <h3 class="mt-1.5 text-base font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                    {{ job.title }}
                  </h3>

                  <!-- Budget -->
                  <div class="mt-3">
                    <app-price-display [min]="job.budgetMin" [max]="job.budgetMax" />
                  </div>

                  <!-- Meta row -->
                  <div class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-muted-foreground">
                    @if (job.city) {
                      <span class="inline-flex items-center gap-1">
                        <lucide-icon [img]="MapPinIcon" [size]="14" />
                        {{ job.city }}{{ job.province ? ', ' + job.province : '' }}
                      </span>
                    }
                    @if (job.remote) {
                      <app-badge label="Remote" variant="info" />
                    }
                    <span class="inline-flex items-center gap-1">
                      <lucide-icon [img]="MessageSquareIcon" [size]="14" />
                      {{ job.proposalCount ?? 0 }} proposal{{ (job.proposalCount ?? 0) !== 1 ? 's' : '' }}
                    </span>
                    <span class="inline-flex items-center gap-1">
                      <lucide-icon [img]="ClockIcon" [size]="14" />
                      {{ job.createdAt | relativeTime }}
                    </span>
                  </div>
                </a>
              }
            </div>

            <!-- Pagination -->
            @if (store.pagination().totalPages > 1) {
              <div class="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  [disabled]="store.pagination().page === 0"
                  (click)="store.setPage(store.pagination().page - 1)"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <lucide-icon [img]="ChevronLeftIcon" [size]="16" />
                  Previous
                </button>
                <span class="text-sm text-muted-foreground">
                  Page {{ store.pagination().page + 1 }} of {{ store.pagination().totalPages }}
                </span>
                <button
                  type="button"
                  [disabled]="store.pagination().page >= store.pagination().totalPages - 1"
                  (click)="store.setPage(store.pagination().page + 1)"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                  <lucide-icon [img]="ChevronRightIcon" [size]="16" />
                </button>
              </div>
            }
          }
        </div>
      </div>
    </div>

    <!-- Reusable Filter Panel Template -->
    <ng-template #filterPanel>
      <div class="space-y-5">
        <!-- Category -->
        <div>
          <label class="mb-1.5 block text-sm font-medium text-foreground">Category</label>
          <select
            [(ngModel)]="filterCategory"
            (ngModelChange)="onDesktopFilterChange()"
            name="category"
            class="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
          >
            <option value="">All categories</option>
            @for (cat of categories(); track cat.id) {
              <option [value]="cat.id">{{ cat.name }}</option>
            }
          </select>
        </div>

        <!-- Location -->
        <div>
          <label class="mb-1.5 block text-sm font-medium text-foreground">City</label>
          <input
            type="text"
            [(ngModel)]="filterCity"
            (change)="onDesktopFilterChange()"
            name="city"
            placeholder="e.g. Milan, Rome..."
            class="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
        </div>

        <!-- Remote toggle -->
        <div>
          <label class="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              [(ngModel)]="filterRemote"
              (ngModelChange)="onDesktopFilterChange()"
              name="remote"
              class="h-4 w-4 rounded border-input text-primary accent-primary focus:ring-ring/20"
            />
            <span class="text-sm font-medium text-foreground">Remote only</span>
          </label>
        </div>

        <!-- Budget Range -->
        <div>
          <label class="mb-1.5 block text-sm font-medium text-foreground">Budget range</label>
          <div class="flex items-center gap-2">
            <input
              type="number"
              [(ngModel)]="filterBudgetMin"
              (change)="onDesktopFilterChange()"
              name="budgetMin"
              placeholder="Min"
              min="0"
              class="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
            <span class="text-sm text-muted-foreground">&ndash;</span>
            <input
              type="number"
              [(ngModel)]="filterBudgetMax"
              (change)="onDesktopFilterChange()"
              name="budgetMax"
              placeholder="Max"
              min="0"
              class="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
            />
          </div>
        </div>

        <!-- Sort -->
        <div>
          <label class="mb-1.5 block text-sm font-medium text-foreground">Sort by</label>
          <select
            [(ngModel)]="filterSort"
            (ngModelChange)="onDesktopFilterChange()"
            name="sort"
            class="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
          >
            <option value="createdAt:desc">Newest first</option>
            <option value="createdAt:asc">Oldest first</option>
            <option value="budgetMax:desc">Highest budget</option>
            <option value="budgetMax:asc">Lowest budget</option>
          </select>
        </div>

        <!-- Clear filters -->
        @if (breakpoint.isDesktop()) {
          <button
            type="button"
            (click)="clearFilters()"
            class="w-full rounded-lg border border-border py-2 text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
          >
            Clear all filters
          </button>
        }
      </div>
    </ng-template>
  `,
})
export class JobListComponent implements OnInit {
  readonly store = inject(JobListStore);
  private readonly categoryService = inject(CategoryService);
  readonly breakpoint = inject(BreakpointService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  // Icons
  readonly SearchIcon = Search;
  readonly SlidersIcon = SlidersHorizontal;
  readonly MapPinIcon = MapPin;
  readonly ClockIcon = Clock;
  readonly MessageSquareIcon = MessageSquare;
  readonly ChevronLeftIcon = ChevronLeft;
  readonly ChevronRightIcon = ChevronRight;
  readonly XIcon = X;

  // Local filter state bound to form controls
  searchQuery = '';
  filterCategory = '';
  filterCity = '';
  filterRemote = false;
  filterBudgetMin: number | null = null;
  filterBudgetMax: number | null = null;
  filterSort = 'createdAt:desc';

  readonly mobileFiltersOpen = signal(false);
  readonly categories = signal<CategoryResponse[]>([]);

  ngOnInit(): void {
    this.loadCategories();
    this.readQueryParams();
    this.applyFilters();
  }

  private loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (cats) => this.categories.set(cats),
    });
  }

  private readQueryParams(): void {
    const params = this.route.snapshot.queryParams;
    if (params['search']) this.searchQuery = params['search'];
    if (params['categoryId']) this.filterCategory = params['categoryId'];
    if (params['city']) this.filterCity = params['city'];
    if (params['remote'] === 'true') this.filterRemote = true;
    if (params['budgetMin']) this.filterBudgetMin = +params['budgetMin'];
    if (params['budgetMax']) this.filterBudgetMax = +params['budgetMax'];
    if (params['sort'] && params['direction']) {
      this.filterSort = `${params['sort']}:${params['direction']}`;
    }
  }

  private syncQueryParams(): void {
    const [sort, direction] = this.filterSort.split(':');
    const queryParams: Record<string, string | number | boolean | null> = {
      search: this.searchQuery || null,
      categoryId: this.filterCategory || null,
      city: this.filterCity || null,
      remote: this.filterRemote ? 'true' : null,
      budgetMin: this.filterBudgetMin ?? null,
      budgetMax: this.filterBudgetMax ?? null,
      sort: sort !== 'createdAt' || direction !== 'desc' ? sort : null,
      direction: sort !== 'createdAt' || direction !== 'desc' ? direction : null,
    };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  onSearch(event: Event): void {
    event.preventDefault();
    this.applyFilters();
  }

  /** Auto-apply when a desktop filter changes */
  onDesktopFilterChange(): void {
    if (this.breakpoint.isDesktop()) {
      this.applyFilters();
    }
  }

  applyFilters(): void {
    const [sort, direction] = this.filterSort.split(':');
    const filters: Partial<JobFilters> = {
      search: this.searchQuery || undefined,
      categoryId: this.filterCategory || undefined,
      city: this.filterCity || undefined,
      remote: this.filterRemote || undefined,
      budgetMin: this.filterBudgetMin ?? undefined,
      budgetMax: this.filterBudgetMax ?? undefined,
      sort,
      direction: direction as 'asc' | 'desc',
    };
    this.store.updateFilters(filters);
    this.syncQueryParams();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.filterCategory = '';
    this.filterCity = '';
    this.filterRemote = false;
    this.filterBudgetMin = null;
    this.filterBudgetMax = null;
    this.filterSort = 'createdAt:desc';
    this.applyFilters();
  }
}
