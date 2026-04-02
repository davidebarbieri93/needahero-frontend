import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  Briefcase,
  FileText,
  CircleCheck,
  Plus,
  ArrowRight,
  Clock,
} from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { JobService } from '../../jobs/job.service';
import { ProposalService } from '../../proposals/proposal.service';
import { JobResponse, JobStatus, ProposalStatus } from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    BadgeComponent,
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
          <p class="mt-1 text-muted-foreground">Here's what's happening with your jobs.</p>
        </div>

        <!-- Stats Cards -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                <lucide-icon [img]="BriefcaseIcon" [size]="20" />
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Active Jobs</p>
                <p class="text-2xl font-bold text-foreground">{{ activeJobsCount() }}</p>
              </div>
            </div>
          </div>
          <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100 text-yellow-600">
                <lucide-icon [img]="FileTextIcon" [size]="20" />
              </div>
              <div>
                <p class="text-sm text-muted-foreground">Pending Proposals</p>
                <p class="text-2xl font-bold text-foreground">{{ pendingProposalsCount() }}</p>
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

        <!-- Recent Jobs -->
        <div class="rounded-xl border border-border bg-card shadow-sm">
          <div class="flex items-center justify-between border-b border-border px-6 py-4">
            <h2 class="text-lg font-semibold text-foreground">Recent Jobs</h2>
            <a routerLink="/dashboard/jobs" class="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View all
              <lucide-icon [img]="ArrowRightIcon" [size]="14" />
            </a>
          </div>
          @if (recentJobs().length === 0) {
            <app-empty-state title="No jobs yet" message="Post your first job to get started finding heroes." />
          } @else {
            <div class="divide-y divide-border">
              @for (job of recentJobs(); track job.id) {
                <a [routerLink]="['/jobs', job.id]" class="flex items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors">
                  <div class="min-w-0 flex-1">
                    <p class="font-medium text-foreground truncate">{{ job.title }}</p>
                    <div class="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                      <span class="flex items-center gap-1">
                        <lucide-icon [img]="ClockIcon" [size]="12" />
                        {{ job.createdAt | relativeTime }}
                      </span>
                      @if (job.proposalCount !== undefined) {
                        <span>{{ job.proposalCount }} proposal{{ job.proposalCount === 1 ? '' : 's' }}</span>
                      }
                    </div>
                  </div>
                  <app-badge [label]="job.status" [variant]="statusVariant(job.status)" />
                </a>
              }
            </div>
          }
        </div>

        <!-- CTA -->
        <a
          routerLink="/jobs/create"
          class="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 transition-colors"
        >
          <lucide-icon [img]="PlusIcon" [size]="18" />
          Post a New Job
        </a>
      </div>
    }
  `,
})
export class CustomerDashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly jobService = inject(JobService);
  private readonly proposalService = inject(ProposalService);

  readonly loading = signal(true);
  readonly allJobs = signal<JobResponse[]>([]);

  readonly userName = computed(() => this.auth.currentUser()?.firstName ?? 'there');

  readonly recentJobs = computed(() => this.allJobs().slice(0, 5));

  readonly activeJobsCount = computed(
    () => this.allJobs().filter(j => j.status === JobStatus.OPEN || j.status === JobStatus.IN_PROGRESS).length
  );

  readonly completedJobsCount = computed(
    () => this.allJobs().filter(j => j.status === JobStatus.COMPLETED).length
  );

  readonly pendingProposalsCount = signal(0);

  // Icon references
  readonly BriefcaseIcon = Briefcase;
  readonly FileTextIcon = FileText;
  readonly CircleCheckIcon = CircleCheck;
  readonly PlusIcon = Plus;
  readonly ArrowRightIcon = ArrowRight;
  readonly ClockIcon = Clock;

  async ngOnInit(): Promise<void> {
    try {
      const [jobsPage, proposalsPage] = await Promise.all([
        firstValueFrom(this.jobService.getMyJobs(undefined, 0, 50)),
        firstValueFrom(this.proposalService.getMyProposals(ProposalStatus.PENDING, 0, 0)),
      ]);
      this.allJobs.set(jobsPage.content);
      this.pendingProposalsCount.set(proposalsPage.totalElements);
    } catch {
      // data stays at defaults
    } finally {
      this.loading.set(false);
    }
  }

  statusVariant(status: JobStatus): 'default' | 'success' | 'warning' | 'danger' | 'info' {
    switch (status) {
      case JobStatus.OPEN:
        return 'info';
      case JobStatus.IN_PROGRESS:
        return 'warning';
      case JobStatus.COMPLETED:
        return 'success';
      case JobStatus.CANCELLED:
        return 'danger';
      case JobStatus.DISPUTED:
        return 'danger';
      default:
        return 'default';
    }
  }
}
