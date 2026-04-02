import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  Search,
  SlidersHorizontal,
  MapPin,
  Briefcase,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-angular';
import { HeroService } from '../hero.service';
import { CategoryService } from '../../jobs/category.service';
import { BreakpointService } from '../../../core/services/breakpoint.service';
import {
  HeroSearchResponse,
  HeroFilters,
  CategoryResponse,
} from '../../../core/models';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-hero-search',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    LucideAngularModule,
    AvatarComponent,
    StarRatingComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
  ],
  template: `
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <!-- Page header -->
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-foreground">Find a Hero</h1>
        <p class="mt-1 text-sm text-muted-foreground">Browse verified professionals ready to help</p>
      </div>

      <!-- Search bar -->
      <div class="mb-6">
        <div class="relative">
          <lucide-icon [img]="SearchIcon" [size]="20" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search heroes by name, skill, or keyword..."
            [ngModel]="searchQuery()"
            (ngModelChange)="onSearchChange($event)"
            class="w-full rounded-lg border border-border bg-card pl-10 pr-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
          />
        </div>
      </div>

      <div class="flex gap-8">
        <!-- Mobile filter button -->
        @if (!breakpoint.isDesktop()) {
          <button
            (click)="mobileFiltersOpen.set(true)"
            class="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors">
            <lucide-icon [img]="SlidersIcon" [size]="18" />
            Filters
          </button>
        }

        <!-- Mobile filter slide-out panel -->
        @if (mobileFiltersOpen()) {
          <div class="fixed inset-0 z-50 flex">
            <div class="fixed inset-0 bg-black/50" (click)="mobileFiltersOpen.set(false)"></div>
            <div class="relative ml-auto h-full w-80 max-w-full overflow-y-auto bg-card p-6 shadow-xl">
              <div class="mb-6 flex items-center justify-between">
                <h2 class="text-lg font-semibold text-foreground">Filters</h2>
                <button (click)="mobileFiltersOpen.set(false)" class="text-muted-foreground hover:text-foreground transition-colors">
                  <lucide-icon [img]="XIcon" [size]="20" />
                </button>
              </div>

              <!-- Category -->
              <div class="space-y-5">
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-foreground">Category</label>
                  <select
                    [ngModel]="filterCategoryId()"
                    (ngModelChange)="filterCategoryId.set($event)"
                    class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                    <option value="">All categories</option>
                    @for (cat of categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-foreground">City</label>
                  <input
                    type="text"
                    placeholder="Any city"
                    [ngModel]="filterCity()"
                    (ngModelChange)="filterCity.set($event)"
                    class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-foreground">Minimum Rating</label>
                  <select
                    [ngModel]="filterMinRating()"
                    (ngModelChange)="filterMinRating.set(+$event)"
                    class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                    <option [value]="0">Any rating</option>
                    <option [value]="3">3+ stars</option>
                    <option [value]="3.5">3.5+ stars</option>
                    <option [value]="4">4+ stars</option>
                    <option [value]="4.5">4.5+ stars</option>
                  </select>
                </div>
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-foreground">Sort by</label>
                  <select
                    [ngModel]="filterSort()"
                    (ngModelChange)="filterSort.set($event)"
                    class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                    <option value="averageRating">Rating</option>
                    <option value="completedJobs">Completed Jobs</option>
                    <option value="hourlyRate">Hourly Rate</option>
                    <option value="firstName">Name</option>
                  </select>
                </div>
              </div>

              <button
                (click)="applyFilters(); mobileFiltersOpen.set(false)"
                class="mt-6 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                Apply Filters
              </button>
            </div>
          </div>
        }

        <!-- Desktop sidebar filters -->
        @if (breakpoint.isDesktop()) {
          <aside class="w-64 shrink-0">
            <div class="sticky top-24 rounded-lg border border-border bg-card p-5">
              <h2 class="mb-4 text-lg font-semibold text-foreground">Filters</h2>
              <div class="space-y-5">
                <!-- Category -->
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-foreground">Category</label>
                  <select
                    [ngModel]="filterCategoryId()"
                    (ngModelChange)="filterCategoryId.set($event)"
                    class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                    <option value="">All categories</option>
                    @for (cat of categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>

                <!-- City -->
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-foreground">City</label>
                  <input
                    type="text"
                    placeholder="Any city"
                    [ngModel]="filterCity()"
                    (ngModelChange)="filterCity.set($event)"
                    class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <!-- Min Rating -->
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-foreground">Minimum Rating</label>
                  <select
                    [ngModel]="filterMinRating()"
                    (ngModelChange)="filterMinRating.set(+$event)"
                    class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                    <option [value]="0">Any rating</option>
                    <option [value]="3">3+ stars</option>
                    <option [value]="3.5">3.5+ stars</option>
                    <option [value]="4">4+ stars</option>
                    <option [value]="4.5">4.5+ stars</option>
                  </select>
                </div>

                <!-- Sort -->
                <div>
                  <label class="mb-1.5 block text-sm font-medium text-foreground">Sort by</label>
                  <select
                    [ngModel]="filterSort()"
                    (ngModelChange)="filterSort.set($event)"
                    class="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                    <option value="averageRating">Rating</option>
                    <option value="completedJobs">Completed Jobs</option>
                    <option value="hourlyRate">Hourly Rate</option>
                    <option value="firstName">Name</option>
                  </select>
                </div>
              </div>

              <button
                (click)="applyFilters()"
                class="mt-6 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
                Apply Filters
              </button>
            </div>
          </aside>
        }

        <!-- Hero cards grid -->
        <div class="flex-1 min-w-0">
          @if (loading()) {
            <app-loading-spinner [fullPage]="true" />
          } @else if (heroes().length === 0) {
            <app-empty-state
              title="No heroes found"
              message="Try adjusting your filters or search terms." />
          } @else {
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              @for (hero of heroes(); track hero.userId) {
                <a
                  [routerLink]="['/heroes', hero.userId]"
                  class="group rounded-lg border border-border bg-card p-5 shadow-sm hover:shadow-md hover:border-primary/30 transition-all">
                  <div class="flex items-start gap-3">
                    <app-avatar [src]="hero.avatarUrl" [name]="hero.firstName + ' ' + hero.lastName" size="lg" />
                    <div class="min-w-0 flex-1">
                      <h3 class="font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                        {{ hero.firstName }} {{ hero.lastName }}
                      </h3>
                      <p class="text-sm text-muted-foreground truncate">{{ hero.headline }}</p>
                    </div>
                  </div>

                  <div class="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
                    <span class="flex items-center gap-1">
                      <lucide-icon [img]="MapPinIcon" [size]="14" />
                      {{ hero.city }}, {{ hero.province }}
                    </span>
                    @if (hero.hourlyRate) {
                      <span class="ml-auto font-semibold text-foreground">&euro;{{ hero.hourlyRate }}/hr</span>
                    }
                  </div>

                  <div class="mt-3 flex items-center gap-4 text-sm">
                    <app-star-rating [value]="hero.averageRating" [readonly]="true" size="sm" [showValue]="true" />
                    <span class="flex items-center gap-1 text-muted-foreground">
                      <lucide-icon [img]="BriefcaseIcon" [size]="14" />
                      {{ hero.completedJobs }} jobs
                    </span>
                  </div>

                  @if (hero.skills && hero.skills.length > 0) {
                    <div class="mt-3 flex flex-wrap gap-1.5">
                      @for (skill of hero.skills.slice(0, 3); track skill.id) {
                        <span class="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                          {{ skill.name }}
                        </span>
                      }
                      @if (hero.skills.length > 3) {
                        <span class="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                          +{{ hero.skills.length - 3 }}
                        </span>
                      }
                    </div>
                  }
                </a>
              }
            </div>

            <!-- Pagination -->
            @if (totalPages() > 1) {
              <div class="mt-8 flex items-center justify-center gap-4">
                <button
                  (click)="goToPage(currentPage() - 1)"
                  [disabled]="currentPage() === 0"
                  class="flex items-center gap-1 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  <lucide-icon [img]="ChevronLeftIcon" [size]="16" />
                  Previous
                </button>
                <span class="text-sm text-muted-foreground">
                  Page {{ currentPage() + 1 }} of {{ totalPages() }}
                </span>
                <button
                  (click)="goToPage(currentPage() + 1)"
                  [disabled]="currentPage() >= totalPages() - 1"
                  class="flex items-center gap-1 rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                  Next
                  <lucide-icon [img]="ChevronRightIcon" [size]="16" />
                </button>
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class HeroSearchComponent implements OnInit {
  private readonly heroService = inject(HeroService);
  private readonly categoryService = inject(CategoryService);
  readonly breakpoint = inject(BreakpointService);

  // Icons
  readonly SearchIcon = Search;
  readonly SlidersIcon = SlidersHorizontal;
  readonly MapPinIcon = MapPin;
  readonly BriefcaseIcon = Briefcase;
  readonly XIcon = X;
  readonly ChevronLeftIcon = ChevronLeft;
  readonly ChevronRightIcon = ChevronRight;

  // State
  readonly heroes = signal<HeroSearchResponse[]>([]);
  readonly categories = signal<CategoryResponse[]>([]);
  readonly loading = signal(false);
  readonly currentPage = signal(0);
  readonly totalPages = signal(0);
  readonly totalElements = signal(0);
  readonly mobileFiltersOpen = signal(false);

  // Filter state
  readonly searchQuery = signal('');
  readonly filterCategoryId = signal('');
  readonly filterCity = signal('');
  readonly filterMinRating = signal(0);
  readonly filterSort = signal('averageRating');

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.categoryService.getCategories().subscribe({
      next: (cats) => this.categories.set(cats),
    });
    this.loadHeroes();
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(0);
      this.loadHeroes();
    }, 400);
  }

  applyFilters(): void {
    this.currentPage.set(0);
    this.loadHeroes();
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages()) return;
    this.currentPage.set(page);
    this.loadHeroes();
  }

  private buildFilters(): HeroFilters {
    const filters: HeroFilters = {
      sort: this.filterSort(),
      direction: this.filterSort() === 'hourlyRate' || this.filterSort() === 'firstName' ? 'asc' : 'desc',
    };
    if (this.searchQuery()) filters.search = this.searchQuery();
    if (this.filterCategoryId()) filters.categoryId = this.filterCategoryId();
    if (this.filterCity()) filters.city = this.filterCity();
    if (this.filterMinRating() > 0) filters.minRating = this.filterMinRating();
    return filters;
  }

  private loadHeroes(): void {
    this.loading.set(true);
    this.heroService.searchHeroes(this.buildFilters(), this.currentPage(), 12).subscribe({
      next: (res) => {
        this.heroes.set(res.content);
        this.totalPages.set(res.totalPages);
        this.totalElements.set(res.totalElements);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
