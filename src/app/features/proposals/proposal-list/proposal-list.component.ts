import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  FileText,
  Clock,
  CircleDollarSign,
  CalendarDays,
} from 'lucide-angular';
import { ProposalService } from '../proposal.service';
import { AuthService } from '../../../core/auth/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProposalResponse, ProposalStatus } from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-proposal-list',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    BadgeComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ConfirmDialogComponent,
    RelativeTimePipe,
  ],
  template: `
    <div class="px-4 py-6 sm:px-6 lg:px-8">
      <div class="mb-6">
        <h1 class="text-2xl font-bold text-foreground">My Proposals</h1>
        <p class="mt-1 text-sm text-muted-foreground">Track and manage your submitted proposals</p>
      </div>

      <!-- Status tab filters -->
      <div class="mb-6 flex flex-wrap gap-2">
        @for (tab of statusTabs; track tab.value) {
          <button
            (click)="onTabChange(tab.value)"
            class="rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
            [class]="activeTab() === tab.value
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:text-foreground'">
            {{ tab.label }}
          </button>
        }
      </div>

      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (filteredProposals().length === 0) {
        <app-empty-state
          title="No proposals found"
          [message]="activeTab() === '' ? 'Browse jobs and submit your first proposal!' : 'No ' + activeTabLabel() + ' proposals.'">
        </app-empty-state>
      } @else {
        <div class="space-y-4">
          @for (proposal of filteredProposals(); track proposal.id) {
            <div class="rounded-lg border border-border bg-card p-5 shadow-sm hover:shadow-md transition-all">
              <div class="flex items-start justify-between gap-4">
                <div class="flex-1 min-w-0">
                  <a [routerLink]="['/jobs', proposal.jobId]"
                     class="font-semibold text-foreground hover:text-primary transition-colors">
                    <lucide-icon [img]="FileTextIcon" [size]="16" class="inline mr-1.5 text-muted-foreground" />
                    {{ proposal.jobTitle || 'Job' }}
                  </a>
                  <p class="mt-1 text-sm text-muted-foreground line-clamp-2">{{ proposal.coverLetter }}</p>
                </div>
                <div class="text-right shrink-0">
                  <div class="flex items-center gap-1 text-foreground">
                    <lucide-icon [img]="DollarIcon" [size]="16" class="text-muted-foreground" />
                    <span class="font-semibold">&euro;{{ proposal.proposedPrice }}</span>
                  </div>
                  @if (proposal.estimatedDays) {
                    <p class="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                      <lucide-icon [img]="CalendarIcon" [size]="12" />
                      {{ proposal.estimatedDays }} days
                    </p>
                  }
                </div>
              </div>

              <div class="mt-3 flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <app-badge [label]="proposal.status" [variant]="statusVariant(proposal.status)" />
                  <span class="flex items-center gap-1 text-xs text-muted-foreground">
                    <lucide-icon [img]="ClockIcon" [size]="12" />
                    {{ proposal.createdAt | relativeTime }}
                  </span>
                </div>

                @if (auth.isHero() && proposal.status === 'PENDING') {
                  <button
                    (click)="confirmWithdraw(proposal)"
                    class="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
                    Withdraw
                  </button>
                }
              </div>
            </div>
          }
        </div>

        <!-- Pagination -->
        @if (totalPages() > 1) {
          <div class="mt-8 flex items-center justify-center gap-4">
            <button
              (click)="goToPage(currentPage() - 1)"
              [disabled]="currentPage() === 0"
              class="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              Previous
            </button>
            <span class="text-sm text-muted-foreground">
              Page {{ currentPage() + 1 }} of {{ totalPages() }}
            </span>
            <button
              (click)="goToPage(currentPage() + 1)"
              [disabled]="currentPage() >= totalPages() - 1"
              class="rounded-md border border-border px-4 py-2 text-sm font-medium hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              Next
            </button>
          </div>
        }
      }
    </div>

    <!-- Withdraw confirmation dialog -->
    <app-confirm-dialog
      [open]="withdrawDialogOpen()"
      title="Withdraw Proposal"
      message="Are you sure you want to withdraw this proposal? This action cannot be undone."
      confirmLabel="Withdraw"
      [destructive]="true"
      (confirm)="onWithdrawConfirm()"
      (cancel)="withdrawDialogOpen.set(false)" />
  `,
})
export class ProposalListComponent implements OnInit {
  private readonly proposalService = inject(ProposalService);
  readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);

  // Icons
  readonly FileTextIcon = FileText;
  readonly ClockIcon = Clock;
  readonly DollarIcon = CircleDollarSign;
  readonly CalendarIcon = CalendarDays;

  // State
  readonly proposals = signal<ProposalResponse[]>([]);
  readonly loading = signal(true);
  readonly currentPage = signal(0);
  readonly totalPages = signal(0);
  readonly activeTab = signal<string>('');
  readonly withdrawDialogOpen = signal(false);

  private proposalToWithdraw: ProposalResponse | null = null;

  readonly statusTabs = [
    { label: 'All', value: '' },
    { label: 'Pending', value: ProposalStatus.PENDING },
    { label: 'Accepted', value: ProposalStatus.ACCEPTED },
    { label: 'Rejected', value: ProposalStatus.REJECTED },
  ];

  readonly filteredProposals = signal<ProposalResponse[]>([]);

  ngOnInit(): void {
    this.loadProposals();
  }

  activeTabLabel(): string {
    const tab = this.statusTabs.find((t) => t.value === this.activeTab());
    return tab?.label.toLowerCase() ?? '';
  }

  onTabChange(status: string): void {
    this.activeTab.set(status);
    this.currentPage.set(0);
    this.loadProposals();
  }

  goToPage(page: number): void {
    if (page < 0 || page >= this.totalPages()) return;
    this.currentPage.set(page);
    this.loadProposals();
  }

  statusVariant(status: string): 'default' | 'success' | 'warning' | 'danger' | 'info' {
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

  confirmWithdraw(proposal: ProposalResponse): void {
    this.proposalToWithdraw = proposal;
    this.withdrawDialogOpen.set(true);
  }

  onWithdrawConfirm(): void {
    if (!this.proposalToWithdraw) return;
    const id = this.proposalToWithdraw.id;
    this.withdrawDialogOpen.set(false);

    this.proposalService.withdrawProposal(id).subscribe({
      next: () => {
        this.notifications.success('Proposal withdrawn successfully.');
        this.loadProposals();
      },
      error: () => {
        this.notifications.error('Failed to withdraw proposal.');
      },
    });
  }

  private loadProposals(): void {
    this.loading.set(true);
    const status = this.activeTab() || undefined;
    this.proposalService.getMyProposals(status, this.currentPage(), 10).subscribe({
      next: (res) => {
        this.proposals.set(res.content);
        this.filteredProposals.set(res.content);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }
}
