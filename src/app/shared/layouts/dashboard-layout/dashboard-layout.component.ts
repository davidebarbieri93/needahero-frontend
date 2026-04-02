import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideAngularModule,
  LucideIconData,
  Briefcase,
  FileText,
  MessageSquare,
  CreditCard,
  Search,
  LayoutDashboard,
  Users,
  DollarSign,
} from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { BreakpointService } from '../../../core/services/breakpoint.service';
import { UserRole } from '../../../core/models/common.model';

interface NavItem {
  label: string;
  route: string;
  icon: LucideIconData;
}

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  template: `
    <div class="flex h-[calc(100vh-4rem)]">
      <!-- Desktop Sidebar -->
      @if (breakpoint.isDesktop()) {
        <aside class="w-64 shrink-0 border-r border-border bg-card overflow-y-auto">
          <nav class="flex flex-col gap-1 p-4">
            @for (item of navItems(); track item.route) {
              <a
                [routerLink]="item.route"
                routerLinkActive="bg-primary/10 text-primary font-semibold"
                [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
                class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <lucide-icon [img]="item.icon" [size]="18" />
                {{ item.label }}
              </a>
            }
          </nav>
        </aside>
      }

      <!-- Main Content -->
      <main class="flex-1 overflow-y-auto" [class.pb-16]="!breakpoint.isDesktop()">
        <div class="container mx-auto p-4 lg:p-6">
          <router-outlet />
        </div>
      </main>
    </div>

    <!-- Mobile Bottom Tab Bar -->
    @if (!breakpoint.isDesktop()) {
      <nav class="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-card safe-area-bottom">
        <div class="flex items-center justify-around h-14">
          @for (item of navItems(); track item.route) {
            <a
              [routerLink]="item.route"
              routerLinkActive="text-primary"
              [routerLinkActiveOptions]="{ exact: item.route === '/dashboard' }"
              class="flex flex-col items-center justify-center gap-0.5 px-2 py-1 text-muted-foreground transition-colors"
            >
              <lucide-icon [img]="item.icon" [size]="20" />
              <span class="text-[10px] font-medium">{{ item.label }}</span>
            </a>
          }
        </div>
      </nav>
    }
  `,
})
export class DashboardLayoutComponent {
  private readonly auth = inject(AuthService);
  readonly breakpoint = inject(BreakpointService);

  private readonly customerNav: NavItem[] = [
    { label: 'My Jobs', route: '/dashboard/jobs', icon: Briefcase },
    { label: 'Proposals', route: '/dashboard/proposals', icon: FileText },
    { label: 'Chat', route: '/dashboard/chat', icon: MessageSquare },
    { label: 'Payments', route: '/dashboard/payments', icon: CreditCard },
  ];

  private readonly heroNav: NavItem[] = [
    { label: 'Find Jobs', route: '/dashboard/find-jobs', icon: Search },
    { label: 'My Proposals', route: '/dashboard/proposals', icon: FileText },
    { label: 'Chat', route: '/dashboard/chat', icon: MessageSquare },
    { label: 'Earnings', route: '/dashboard/earnings', icon: DollarSign },
  ];

  private readonly adminNav: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: LayoutDashboard },
    { label: 'Users', route: '/dashboard/users', icon: Users },
    { label: 'Jobs', route: '/dashboard/jobs', icon: Briefcase },
    { label: 'Payments', route: '/dashboard/payments', icon: CreditCard },
  ];

  readonly navItems = computed<NavItem[]>(() => {
    const role = this.auth.userRole();
    switch (role) {
      case UserRole.HERO:
        return this.heroNav;
      case UserRole.ADMIN:
        return this.adminNav;
      case UserRole.CUSTOMER:
      default:
        return this.customerNav;
    }
  });
}
