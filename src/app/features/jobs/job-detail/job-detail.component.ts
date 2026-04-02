import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  LucideAngularModule,
  ArrowLeft,
  MapPin,
  Clock,
  Send,
  CircleCheck,
  CircleX,
  Megaphone,
  Ban,
  CalendarDays,
} from 'lucide-angular';
import { firstValueFrom } from 'rxjs';
import { JobService } from '../job.service';
import { ProposalService } from '../../proposals/proposal.service';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import {
  JobDetailResponse,
  JobStatus,
  ProposalResponse,
  ProposalStatus,
  CreateProposalRequest,
} from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { PriceDisplayComponent } from '../../../shared/components/price-display/price-display.component';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    LucideAngularModule,
    BadgeComponent,
    PriceDisplayComponent,
    AvatarComponent,
    StarRatingComponent,
    LoadingSpinnerComponent,
    ConfirmDialogComponent,
    RelativeTimePipe,
  ],
  template: `
    @if (loading()) {
      <app-loading-spinner [fullPage]="true" />
    } @else if (job()) {
      <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <!-- Back link -->
        <a
          routerLink="/jobs"
          class="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <lucide-icon [img]="ArrowLeftIcon" [size]="16" />
          Back to Jobs
        </a>

        <div class="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <!-- LEFT COLUMN: Job details -->
          <div class="lg:col-span-2 space-y-6">
            <!-- Main job card -->
            <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
              <!-- Status badges -->
              <div class="flex flex-wrap items-center gap-2 mb-4">
                <app-badge [label]="job()!.category.name" />
                <app-badge [label]="job()!.status" [variant]="statusVariant(job()!.status)" />
                @if (job()!.remote) {
                  <app-badge label="Remote" variant="info" />
                }
              </div>

              <!-- Title -->
              <h1 class="text-2xl font-bold text-foreground sm:text-3xl">{{ job()!.title }}</h1>

              <!-- Meta info -->
              <div class="mt-3 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                @if (job()!.city) {
                  <span class="inline-flex items-center gap-1">
                    <lucide-icon [img]="MapPinIcon" [size]="16" />
                    {{ job()!.city }}{{ job()!.province ? ', ' + job()!.province : '' }}
                  </span>
                }
                <span class="inline-flex items-center gap-1">
                  <lucide-icon [img]="ClockIcon" [size]="16" />
                  Posted {{ job()!.createdAt | relativeTime }}
                </span>
              </div>

              <!-- Budget -->
              <div class="mt-4 rounded-lg bg-muted/50 px-4 py-3">
                <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Budget</span>
                <div class="mt-1">
                  <app-price-display [min]="job()!.budgetMin" [max]="job()!.budgetMax" />
                </div>
              </div>

              <!-- Description -->
              <div class="mt-6">
                <h3 class="text-sm font-semibold text-foreground mb-2">Description</h3>
                <p class="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{{ job()!.description }}</p>
              </div>

              <!-- Skills -->
              @if (job()!.skills?.length) {
                <div class="mt-6">
                  <h3 class="text-sm font-semibold text-foreground mb-2">Required Skills</h3>
                  <div class="flex flex-wrap gap-2">
                    @for (skill of job()!.skills; track skill.id) {
                      <span class="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        {{ skill.name }}
                      </span>
                    }
                  </div>
                </div>
              }
            </div>

            <!-- Customer info card -->
            <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
              <h3 class="text-sm font-semibold text-foreground mb-4">Posted by</h3>
              <div class="flex items-center gap-3">
                <app-avatar
                  [name]="job()!.customer.firstName + ' ' + job()!.customer.lastName"
                  [src]="job()!.customer.avatarUrl"
                  size="lg"
                />
                <div>
                  <p class="font-semibold text-foreground">
                    {{ job()!.customer.firstName }} {{ job()!.customer.lastName }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Action buttons -->
            @if (auth.isAuthenticated()) {
              <div class="flex flex-wrap gap-3">
                <!-- Owner + DRAFT: Publish -->
                @if (isOwner() && job()!.status === 'DRAFT') {
                  <button
                    type="button"
                    (click)="publishJob()"
                    [disabled]="actionLoading()"
                    class="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50"
                  >
                    <lucide-icon [img]="MegaphoneIcon" [size]="16" />
                    Publish Job
                  </button>
                }

                <!-- Owner + OPEN or IN_PROGRESS: Cancel -->
                @if (isOwner() && (job()!.status === 'OPEN' || job()!.status === 'IN_PROGRESS')) {
                  <button
                    type="button"
                    (click)="confirmAction.set('cancel')"
                    [disabled]="actionLoading()"
                    class="inline-flex items-center gap-2 rounded-lg border border-destructive px-5 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
                  >
                    <lucide-icon [img]="BanIcon" [size]="16" />
                    Cancel Job
                  </button>
                }

                <!-- Owner + IN_PROGRESS: Complete -->
                @if (isOwner() && job()!.status === 'IN_PROGRESS') {
                  <button
                    type="button"
                    (click)="confirmAction.set('complete')"
                    [disabled]="actionLoading()"
                    class="inline-flex items-center gap-2 rounded-lg bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground shadow-sm hover:bg-secondary/90 transition-colors disabled:opacity-50"
                  >
                    <lucide-icon [img]="CheckCircleIcon" [size]="16" />
                    Mark Complete
                  </button>
                }

                <!-- Hero + OPEN: Submit Proposal -->
                @if (auth.isHero() && job()!.status === 'OPEN' && !isOwner()) {
                  <button
                    type="button"
                    (click)="showProposalForm.set(!showProposalForm())"
                    class="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
                  >
                    <lucide-icon [img]="SendIcon" [size]="16" />
                    {{ showProposalForm() ? 'Cancel' : 'Submit Proposal' }}
                  </button>
                }
              </div>
            }

            <!-- Inline Proposal Form -->
            @if (showProposalForm()) {
              <div class="rounded-xl border border-primary/30 bg-card p-6 shadow-sm">
                <h3 class="text-lg font-semibold text-foreground mb-4">Submit Your Proposal</h3>
                <form (submit)="submitProposal($event)" class="space-y-4">
                  <!-- Cover letter -->
                  <div>
                    <label class="mb-1.5 block text-sm font-medium text-foreground">Cover Letter</label>
                    <textarea
                      [(ngModel)]="proposalCoverLetter"
                      name="coverLetter"
                      rows="5"
                      required
                      placeholder="Tell the customer why you're the best fit for this job..."
                      class="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20 resize-y"
                    ></textarea>
                  </div>

                  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <!-- Proposed price -->
                    <div>
                      <label class="mb-1.5 block text-sm font-medium text-foreground">Proposed Price (&euro;)</label>
                      <input
                        type="number"
                        [(ngModel)]="proposalPrice"
                        name="proposedPrice"
                        required
                        min="1"
                        placeholder="Your price"
                        class="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
                      />
                    </div>

                    <!-- Estimated days -->
                    <div>
                      <label class="mb-1.5 block text-sm font-medium text-foreground">Estimated Days</label>
                      <input
                        type="number"
                        [(ngModel)]="proposalDays"
                        name="estimatedDays"
                        min="1"
                        placeholder="Days to complete"
                        class="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
                      />
                    </div>
                  </div>

                  <div class="flex justify-end">
                    <button
                      type="submit"
                      [disabled]="proposalSubmitting() || !proposalCoverLetter || !proposalPrice"
                      class="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      @if (proposalSubmitting()) {
                        <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"></div>
                      }
                      Send Proposal
                    </button>
                  </div>
                </form>
              </div>
            }
          </div>

          <!-- RIGHT COLUMN: Proposals list (visible to owner) -->
          <div class="space-y-4">
            @if (isOwner()) {
              <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
                <h2 class="text-lg font-semibold text-foreground mb-4">
                  Proposals ({{ proposals().length }})
                </h2>

                @if (proposals().length === 0) {
                  <p class="text-sm text-muted-foreground">No proposals yet. Share your job listing to attract heroes.</p>
                } @else {
                  <div class="space-y-4">
                    @for (proposal of proposals(); track proposal.id) {
                      <div
                        [class]="'rounded-lg border p-4 transition-colors ' + (proposal.status === 'ACCEPTED' ? 'border-primary/30 bg-primary/5' : 'border-border')"
                      >
                        <!-- Hero info -->
                        <div class="flex items-start gap-3">
                          <app-avatar
                            size="sm"
                            [name]="proposal.hero.firstName + ' ' + proposal.hero.lastName"
                            [src]="proposal.hero.avatarUrl"
                          />
                          <div class="flex-1 min-w-0">
                            <p class="text-sm font-semibold text-foreground truncate">
                              {{ proposal.hero.firstName }} {{ proposal.hero.lastName }}
                            </p>
                            <app-star-rating
                              [value]="proposal.hero.averageRating"
                              size="sm"
                              [showValue]="true"
                            />
                          </div>
                          <div class="text-right shrink-0">
                            <p class="text-sm font-bold text-foreground">&euro;{{ proposal.proposedPrice }}</p>
                            @if (proposal.estimatedDays) {
                              <p class="text-xs text-muted-foreground inline-flex items-center gap-1">
                                <lucide-icon [img]="CalendarDaysIcon" [size]="12" />
                                {{ proposal.estimatedDays }}d
                              </p>
                            }
                          </div>
                        </div>

                        <!-- Cover letter excerpt -->
                        <p class="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-3">
                          {{ proposal.coverLetter }}
                        </p>

                        <!-- Status + Actions -->
                        <div class="mt-3 flex items-center justify-between">
                          <app-badge [label]="proposal.status" [variant]="proposalStatusVariant(proposal.status)" />

                          @if (proposal.status === 'PENDING' && job()!.status === 'OPEN') {
                            <div class="flex items-center gap-2">
                              <button
                                type="button"
                                (click)="acceptProposal(proposal.id)"
                                [disabled]="actionLoading()"
                                class="inline-flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary/90 transition-colors disabled:opacity-50"
                              >
                                <lucide-icon [img]="CheckCircleIcon" [size]="14" />
                                Accept
                              </button>
                              <button
                                type="button"
                                (click)="rejectProposal(proposal.id)"
                                [disabled]="actionLoading()"
                                class="inline-flex items-center gap-1 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50"
                              >
                                <lucide-icon [img]="XCircleIcon" [size]="14" />
                                Reject
                              </button>
                            </div>
                          }
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            } @else {
              <!-- Non-owner: show proposal count -->
              <div class="rounded-xl border border-border bg-card p-6 shadow-sm">
                <h3 class="text-sm font-semibold text-foreground mb-2">Proposals</h3>
                <p class="text-3xl font-bold text-primary">{{ job()!.proposalCount ?? 0 }}</p>
                <p class="text-xs text-muted-foreground mt-1">freelancers have applied</p>
              </div>
            }
          </div>
        </div>
      </div>

      <!-- Confirm dialogs -->
      <app-confirm-dialog
        [open]="confirmAction() === 'cancel'"
        title="Cancel this job?"
        message="This will cancel the job and notify all applicants. This action cannot be undone."
        confirmLabel="Cancel Job"
        [destructive]="true"
        (confirm)="cancelJob()"
        (cancel)="confirmAction.set(null)"
      />
      <app-confirm-dialog
        [open]="confirmAction() === 'complete'"
        title="Mark job as complete?"
        message="This will mark the job as completed and trigger payment release to the hero."
        confirmLabel="Complete Job"
        (confirm)="completeJob()"
        (cancel)="confirmAction.set(null)"
      />
    }
  `,
})
export class JobDetailComponent implements OnInit {
  private readonly jobService = inject(JobService);
  private readonly proposalService = inject(ProposalService);
  readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notification = inject(NotificationService);

  // Icons
  readonly ArrowLeftIcon = ArrowLeft;
  readonly MapPinIcon = MapPin;
  readonly ClockIcon = Clock;
  readonly SendIcon = Send;
  readonly CheckCircleIcon = CircleCheck;
  readonly XCircleIcon = CircleX;
  readonly MegaphoneIcon = Megaphone;
  readonly BanIcon = Ban;
  readonly CalendarDaysIcon = CalendarDays;

  // State
  readonly job = signal<JobDetailResponse | null>(null);
  readonly proposals = signal<ProposalResponse[]>([]);
  readonly loading = signal(true);
  readonly actionLoading = signal(false);
  readonly showProposalForm = signal(false);
  readonly proposalSubmitting = signal(false);
  readonly confirmAction = signal<'cancel' | 'complete' | null>(null);

  // Proposal form fields
  proposalCoverLetter = '';
  proposalPrice: number | null = null;
  proposalDays: number | null = null;

  readonly isOwner = computed(() => {
    const userId = this.auth.userId();
    const job = this.job();
    return !!userId && !!job && job.customer.id === userId;
  });

  async ngOnInit(): Promise<void> {
    const jobId = this.route.snapshot.paramMap.get('jobId')!;
    try {
      const jobData = await firstValueFrom(this.jobService.getJob(jobId));
      this.job.set(jobData);

      // Load proposals if the current user owns the job
      if (this.auth.userId() && jobData.customer.id === this.auth.userId()) {
        try {
          const proposalData = await firstValueFrom(
            this.proposalService.getProposalsForJob(jobId),
          );
          this.proposals.set(proposalData.content);
        } catch {
          // Proposals may fail if not authorized; silently ignore
        }
      }
    } catch {
      this.notification.error('Failed to load job details.');
      this.router.navigate(['/jobs']);
    } finally {
      this.loading.set(false);
    }
  }

  async publishJob(): Promise<void> {
    this.actionLoading.set(true);
    try {
      const updated = await firstValueFrom(this.jobService.publishJob(this.job()!.id));
      this.job.set({ ...this.job()!, status: updated.status });
      this.notification.success('Job published successfully!');
    } catch {
      this.notification.error('Failed to publish job.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async cancelJob(): Promise<void> {
    this.confirmAction.set(null);
    this.actionLoading.set(true);
    try {
      const updated = await firstValueFrom(this.jobService.cancelJob(this.job()!.id));
      this.job.set({ ...this.job()!, status: updated.status });
      this.notification.success('Job cancelled.');
    } catch {
      this.notification.error('Failed to cancel job.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async completeJob(): Promise<void> {
    this.confirmAction.set(null);
    this.actionLoading.set(true);
    try {
      const updated = await firstValueFrom(this.jobService.completeJob(this.job()!.id));
      this.job.set({ ...this.job()!, status: updated.status });
      this.notification.success('Job marked as complete!');
    } catch {
      this.notification.error('Failed to complete job.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async submitProposal(event: Event): Promise<void> {
    event.preventDefault();
    if (!this.proposalCoverLetter || !this.proposalPrice) return;

    this.proposalSubmitting.set(true);
    const request: CreateProposalRequest = {
      coverLetter: this.proposalCoverLetter,
      proposedPrice: this.proposalPrice,
      estimatedDays: this.proposalDays ?? undefined,
    };

    try {
      await firstValueFrom(
        this.proposalService.submitProposal(this.job()!.id, request),
      );
      this.notification.success('Proposal submitted successfully!');
      this.showProposalForm.set(false);
      this.proposalCoverLetter = '';
      this.proposalPrice = null;
      this.proposalDays = null;
      // Refresh job to update proposal count
      const refreshed = await firstValueFrom(this.jobService.getJob(this.job()!.id));
      this.job.set(refreshed);
    } catch {
      this.notification.error('Failed to submit proposal.');
    } finally {
      this.proposalSubmitting.set(false);
    }
  }

  async acceptProposal(proposalId: string): Promise<void> {
    this.actionLoading.set(true);
    try {
      await firstValueFrom(this.proposalService.acceptProposal(proposalId));
      this.notification.success('Proposal accepted!');
      // Refresh both job and proposals
      const [jobData, proposalData] = await Promise.all([
        firstValueFrom(this.jobService.getJob(this.job()!.id)),
        firstValueFrom(this.proposalService.getProposalsForJob(this.job()!.id)),
      ]);
      this.job.set(jobData);
      this.proposals.set(proposalData.content);
    } catch {
      this.notification.error('Failed to accept proposal.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  async rejectProposal(proposalId: string): Promise<void> {
    this.actionLoading.set(true);
    try {
      await firstValueFrom(this.proposalService.rejectProposal(proposalId));
      this.notification.success('Proposal rejected.');
      // Refresh proposals
      const proposalData = await firstValueFrom(
        this.proposalService.getProposalsForJob(this.job()!.id),
      );
      this.proposals.set(proposalData.content);
    } catch {
      this.notification.error('Failed to reject proposal.');
    } finally {
      this.actionLoading.set(false);
    }
  }

  statusVariant(status: string): 'default' | 'success' | 'warning' | 'danger' | 'info' {
    switch (status) {
      case JobStatus.OPEN:
        return 'success';
      case JobStatus.IN_PROGRESS:
        return 'info';
      case JobStatus.COMPLETED:
        return 'success';
      case JobStatus.CANCELLED:
        return 'danger';
      case JobStatus.DISPUTED:
        return 'warning';
      default:
        return 'default';
    }
  }

  proposalStatusVariant(status: string): 'default' | 'success' | 'warning' | 'danger' | 'info' {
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
