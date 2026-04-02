import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  Briefcase,
  Search,
  ChevronLeft,
  ChevronRight,
  Ban,
  Eye,
} from 'lucide-angular';
import { AdminService } from '../admin.service';
import { JobResponse, JobStatus } from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-job-moderation',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideAngularModule, BadgeComponent, LoadingSpinnerComponent, EmptyStateComponent, ConfirmDialogComponent, RelativeTimePipe],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-foreground flex items-center gap-2">
          <lucide-icon [img]="BriefcaseIcon" [size]="24" class="text-primary" />
          Job Moderation
        </h1>
        <p class="mt-1 text-sm text-muted-foreground">
          {{ totalElements() }} jobs total
        </p>
      </div>

      <!-- Search and Filters -->
      <div class="mb-6 flex flex-col sm:flex-row gap-4">
        <div class="relative flex-1">
          <lucide-icon [img]="SearchIcon" [size]="16"
                       class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="text" placeholder="Search jobs..."
                 [ngModel]="searchQuery()"
                 (ngModelChange)="onSearch($event)"
                 class="w-full rounded-md border border-input bg-background pl-10 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <select [ngModel]="statusFilter()"
                (ngModelChange)="onStatusFilter($event)"
                class="rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
          <option value="DISPUTED">Disputed</option>
        </select>
      </div>

      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (jobs().length === 0) {
        <app-empty-state title="No jobs found" message="Try adjusting your search or filter criteria." />
      } @else {
        <!-- Table -->
        <div class="overflow-x-auto rounded-lg border border-border">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Title</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Customer</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Status</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Category</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Date</th>
                <th class="px-4 py-3 text-right text-xs font-medium uppercase text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              @for (job of jobs(); track job.id) {
                <tr class="bg-card hover:bg-muted/30 transition-colors">
                  <td class="px-4 py-3">
                    <span class="text-sm font-medium text-foreground">{{ job.title }}</span>
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">
                    {{ job.customer.firstName }} {{ job.customer.lastName }}
                  </td>
                  <td class="px-4 py-3">
                    <app-badge [label]="formatStatus(job.status)" [variant]="statusVariant(job.status)" />
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">{{ job.category.name }}</td>
                  <td class="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                    {{ job.createdAt | relativeTime }}
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex items-center justify-end gap-2">
                      <a [routerLink]="['/jobs', job.id]"
                         class="rounded-md border border-input p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                         title="View">
                        <lucide-icon [img]="EyeIcon" [size]="16" />
                      </a>
                      @if (job.status !== 'CANCELLED' && job.status !== 'COMPLETED') {
                        <button (click)="confirmCancel(job)"
                                class="rounded-md border border-input p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
                                title="Cancel Job">
                          <lucide-icon [img]="BanIcon" [size]="16" />
                        </button>
                      }
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        @if (totalPages() > 1) {
          <div class="mt-6 flex items-center justify-between">
            <p class="text-sm text-muted-foreground">
              Showing {{ pageStart() }}-{{ pageEnd() }} of {{ totalElements() }}
            </p>
            <div class="flex items-center gap-2">
              <button (click)="goToPage(currentPage() - 1)"
                      [disabled]="currentPage() === 0"
                      class="rounded-md border border-input p-2 text-sm disabled:opacity-50 hover:bg-muted transition-colors">
                <lucide-icon [img]="ChevronLeftIcon" [size]="16" />
              </button>
              <span class="text-sm text-muted-foreground">
                Page {{ currentPage() + 1 }} of {{ totalPages() }}
              </span>
              <button (click)="goToPage(currentPage() + 1)"
                      [disabled]="currentPage() >= totalPages() - 1"
                      class="rounded-md border border-input p-2 text-sm disabled:opacity-50 hover:bg-muted transition-colors">
                <lucide-icon [img]="ChevronRightIcon" [size]="16" />
              </button>
            </div>
          </div>
        }
      }

      <!-- Cancel Confirm Dialog -->
      <app-confirm-dialog
        [open]="showCancelDialog()"
        title="Cancel Job"
        [message]="'Are you sure you want to cancel the job \\'' + (jobToCancel()?.title ?? '') + '\\'? This action cannot be undone.'"
        confirmLabel="Cancel Job"
        [destructive]="true"
        (confirm)="onCancelJob()"
        (cancel)="showCancelDialog.set(false)"
      />
    </div>
  `,
})
export class JobModerationComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly notification = inject(NotificationService);

  readonly jobs = signal<JobResponse[]>([]);
  readonly loading = signal(true);
  readonly searchQuery = signal('');
  readonly statusFilter = signal('');
  readonly currentPage = signal(0);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly pageSize = 20;

  readonly showCancelDialog = signal(false);
  readonly jobToCancel = signal<JobResponse | null>(null);

  readonly pageStart = computed(() => this.currentPage() * this.pageSize + 1);
  readonly pageEnd = computed(() => Math.min((this.currentPage() + 1) * this.pageSize, this.totalElements()));

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  protected readonly BriefcaseIcon = Briefcase;
  protected readonly SearchIcon = Search;
  protected readonly ChevronLeftIcon = ChevronLeft;
  protected readonly ChevronRightIcon = ChevronRight;
  protected readonly BanIcon = Ban;
  protected readonly EyeIcon = Eye;

  async ngOnInit(): Promise<void> {
    await this.loadJobs();
  }

  async loadJobs(): Promise<void> {
    this.loading.set(true);
    try {
      const status = this.statusFilter() || undefined;
      const search = this.searchQuery() || undefined;
      const result = await firstValueFrom(
        this.adminService.listJobs(status, search, this.currentPage(), this.pageSize)
      );
      this.jobs.set(result.content);
      this.totalElements.set(result.totalElements);
      this.totalPages.set(result.totalPages);
    } catch {
      this.jobs.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  onSearch(value: string): void {
    this.searchQuery.set(value);
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(0);
      this.loadJobs();
    }, 300);
  }

  onStatusFilter(status: string): void {
    this.statusFilter.set(status);
    this.currentPage.set(0);
    this.loadJobs();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadJobs();
  }

  confirmCancel(job: JobResponse): void {
    this.jobToCancel.set(job);
    this.showCancelDialog.set(true);
  }

  async onCancelJob(): Promise<void> {
    const job = this.jobToCancel();
    if (!job) return;

    this.showCancelDialog.set(false);
    try {
      await firstValueFrom(this.adminService.cancelJob(job.id));
      this.notification.success(`Job "${job.title}" has been cancelled.`);
      await this.loadJobs();
    } catch (err: any) {
      this.notification.error(err?.error?.message ?? 'Failed to cancel job.');
    } finally {
      this.jobToCancel.set(null);
    }
  }

  formatStatus(status: JobStatus): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  statusVariant(status: JobStatus): 'default' | 'success' | 'warning' | 'danger' | 'info' {
    switch (status) {
      case JobStatus.OPEN: return 'info';
      case JobStatus.IN_PROGRESS: return 'warning';
      case JobStatus.COMPLETED: return 'success';
      case JobStatus.CANCELLED: return 'danger';
      case JobStatus.DISPUTED: return 'danger';
      case JobStatus.DRAFT: return 'default';
      default: return 'default';
    }
  }
}
