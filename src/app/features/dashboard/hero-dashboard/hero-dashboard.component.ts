import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  FileText,
  CircleCheck,
  Briefcase,
  Search,
  ArrowRight,
  Clock,
} from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { ProposalService } from '../../proposals/proposal.service';
import { HeroService } from '../../heroes/hero.service';
import { ProposalResponse, HeroProfileResponse, ProposalStatus } from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { PriceDisplayComponent } from '../../../shared/components/price-display/price-display.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-hero-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    BadgeComponent,
    PriceDisplayComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    RelativeTimePipe,
  ],
  template: `
    @if (loading()) {
      <app-loading-spinner [fullPage]="true" />
    } @else {
      <div class="space-y-8">
        <!-- Welcome -->
        <div>
          <h1 class="text-2xl font-bold text-foreground sm:text-3xl">
            Welcome back, {{ userName() }}
          </h1>
          <p class="mt-1 text-muted-foreground">Here's your hero activity overview.</p>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <lucide-icon [img]="FileTextIcon" [size]="20" />
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Active Proposals</p>
                <p class="text-2xl font-bold text-foreground">{{ activeProposalsCount() }}</p>
              </div>
            </div>
          </div>
          <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100 text-yellow-600">
                <lucide-icon [img]="BriefcaseIcon" [size]="20" />
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Accepted Jobs</p>
                <p class="text-2xl font-bold text-foreground">{{ acceptedJobsCount() }}</p>
              </div>
            </div>
          </div>
          <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600">
                <lucide-icon [img]="CircleCheckIcon" [size]="20" />
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Completed Jobs</p>
                <p class="text-2xl font-bold text-foreground">{{ completedJobsCount() }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Proposals -->
        <div class="rounded-xl border border-border bg-card shadow-sm">
          <div class="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 class="text-lg font-semibold text-foreground">Recent Proposals</h2>
            <a routerLink="/dashboard/proposals" class="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all
              <lucide-icon [img]="ArrowRightIcon" [size]="14" />
            </a>
          </div>
          @if (recentProposals().length === 0) {
            <app-empty-state title="No proposals yet" message="Browse available jobs and submit your first proposal." />
          } @else {
            <div class="divide-y divide-border">
              @for (proposal of recentProposals(); track proposal.id) {
                <a [routerLink]="['/jobs', proposal.jobId]" class="flex items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors">
                  <div class="min-w-0 flex-1">
                    <p class="font-medium text-foreground truncate">{{ proposal.jobTitle ?? 'Job' }}</p>
                    <div class="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                      <app-price-display [max]="proposal.proposedPrice" />
                      <span class="flex items-center gap-1">
                        <lucide-icon [img]="ClockIcon" [size]="12" />
                        {{ proposal.createdAt | relativeTime }}
                      </span>
                    </div>
                  </div>
                  <app-badge [label]="proposal.status" [variant]="proposalStatusVariant(proposal.status)" />
                </a>
              }
            </div>
          }
        </div>

        <!-- CTA -->
        <a
          routerLink="/jobs"
          class="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 transition-colors"
        >
          <lucide-icon [img]="SearchIcon" [size]="18" />
          Find Jobs
        </a>
      </div>
    }
  `,
})
export class HeroDashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly proposalService = inject(ProposalService);
  private readonly heroService = inject(HeroService);

  readonly loading = signal(true);
  readonly allProposals = signal<ProposalResponse[]>([]);
  readonly heroProfile = signal<HeroProfileResponse | null>(null);

  readonly userName = computed(() => this.auth.currentUser()?.firstName ?? 'Hero');

  readonly recentProposals = computed(() => this.allProposals().slice(0, 5));

  readonly activeProposalsCount = computed(
    () => this.allProposals().filter(p => p.status === ProposalStatus.PENDING).length
  );

  readonly acceptedJobsCount = computed(
    () => this.allProposals().filter(p => p.status === ProposalStatus.ACCEPTED).length
  );

  readonly completedJobsCount = computed(() => this.heroProfile()?.completedJobs ?? 0);

  // Icon references
  readonly FileTextIcon = FileText;
  readonly BriefcaseIcon = Briefcase;
  readonly CircleCheckIcon = CircleCheck;
  readonly SearchIcon = Search;
  readonly ArrowRightIcon = ArrowRight;
  readonly ClockIcon = Clock;

  async ngOnInit(): Promise<void> {
    try {
      const [proposalsPage, profile] = await Promise.all([
        firstValueFrom(this.proposalService.getMyProposals(undefined, 0, 50)),
        firstValueFrom(this.heroService.getOwnProfile()).catch(() => null),
      ]);
      this.allProposals.set(proposalsPage.content);
      this.heroProfile.set(profile);
    } catch {
      // data stays at defaults
    } finally {
      this.loading.set(false);
    }
  }

  proposalStatusVariant(status: ProposalStatus): 'default' | 'success' | 'warning' | 'danger' | 'info' {
    switch (status) {
      case ProposalStatus.PENDING:
        return 'warning';
      case ProposalStatus.ACCEPTED:
        return 'success';
      case ProposalStatus.REJECTED:
        return 'danger';
      case ProposalStatus.WITHDRAWN:
        return 'default';
      default:
        return 'default';
    }
  }
}
