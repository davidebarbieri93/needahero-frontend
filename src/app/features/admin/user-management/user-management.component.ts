import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  Users,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-angular';
import { AdminService } from '../admin.service';
import { UserResponse, UserRole } from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, BadgeComponent, LoadingSpinnerComponent, EmptyStateComponent, AvatarComponent, RelativeTimePipe],
  template: `
    <div class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-2xl font-bold text-foreground flex items-center gap-2">
          <lucide-icon [img]="UsersIcon" [size]="24" class="text-primary" />
          User Management
        </h1>
        <p class="mt-1 text-sm text-muted-foreground">
          {{ totalElements() }} users total
        </p>
      </div>

      <!-- Search and Filters -->
      <div class="mb-6 flex flex-col sm:flex-row gap-4">
        <div class="relative flex-1">
          <lucide-icon [img]="SearchIcon" [size]="16"
                       class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="text" placeholder="Search by name or email..."
                 [ngModel]="searchQuery()"
                 (ngModelChange)="onSearch($event)"
                 class="w-full rounded-md border border-input bg-background pl-10 pr-4 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring" />
        </div>
        <select [ngModel]="roleFilter()"
                (ngModelChange)="onRoleFilter($event)"
                class="rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">All Roles</option>
          <option value="CUSTOMER">Customer</option>
          <option value="HERO">Hero</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (users().length === 0) {
        <app-empty-state title="No users found" message="Try adjusting your search or filter criteria." />
      } @else {
        <!-- Table -->
        <div class="overflow-x-auto rounded-lg border border-border">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">User</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Email</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Role</th>
                <th class="px-4 py-3 text-left text-xs font-medium uppercase text-muted-foreground">Joined</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              @for (user of users(); track user.id) {
                <tr class="bg-card hover:bg-muted/30 transition-colors">
                  <td class="px-4 py-3">
                    <div class="flex items-center gap-3">
                      <app-avatar [src]="user.avatarUrl" [name]="user.firstName + ' ' + user.lastName" size="sm" />
                      <span class="text-sm font-medium text-foreground">
                        {{ user.firstName }} {{ user.lastName }}
                      </span>
                    </div>
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">{{ user.email }}</td>
                  <td class="px-4 py-3">
                    <app-badge [label]="user.role" [variant]="roleVariant(user.role)" />
                  </td>
                  <td class="px-4 py-3 text-sm text-muted-foreground">{{ user.createdAt | relativeTime }}</td>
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
    </div>
  `,
})
export class UserManagementComponent implements OnInit {
  private readonly adminService = inject(AdminService);

  readonly users = signal<UserResponse[]>([]);
  readonly loading = signal(true);
  readonly searchQuery = signal('');
  readonly roleFilter = signal('');
  readonly currentPage = signal(0);
  readonly totalElements = signal(0);
  readonly totalPages = signal(0);
  readonly pageSize = 20;

  readonly pageStart = computed(() => this.currentPage() * this.pageSize + 1);
  readonly pageEnd = computed(() => Math.min((this.currentPage() + 1) * this.pageSize, this.totalElements()));

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  protected readonly UsersIcon = Users;
  protected readonly SearchIcon = Search;
  protected readonly ChevronLeftIcon = ChevronLeft;
  protected readonly ChevronRightIcon = ChevronRight;

  async ngOnInit(): Promise<void> {
    await this.loadUsers();
  }

  async loadUsers(): Promise<void> {
    this.loading.set(true);
    try {
      const role = this.roleFilter() || undefined;
      const search = this.searchQuery() || undefined;
      const result = await firstValueFrom(
        this.adminService.listUsers(role, search, this.currentPage(), this.pageSize)
      );
      this.users.set(result.content);
      this.totalElements.set(result.totalElements);
      this.totalPages.set(result.totalPages);
    } catch {
      this.users.set([]);
    } finally {
      this.loading.set(false);
    }
  }

  onSearch(value: string): void {
    this.searchQuery.set(value);
    if (this.searchTimeout) clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(0);
      this.loadUsers();
    }, 300);
  }

  onRoleFilter(role: string): void {
    this.roleFilter.set(role);
    this.currentPage.set(0);
    this.loadUsers();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadUsers();
  }

  roleVariant(role: UserRole): 'default' | 'success' | 'warning' | 'danger' | 'info' {
    switch (role) {
      case UserRole.ADMIN: return 'danger';
      case UserRole.HERO: return 'info';
      case UserRole.CUSTOMER: return 'success';
      default: return 'default';
    }
  }
}
