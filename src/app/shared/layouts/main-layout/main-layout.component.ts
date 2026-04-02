import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideAngularModule,
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  ChevronDown,
} from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { BreakpointService } from '../../../core/services/breakpoint.service';
import { AvatarComponent } from '../../components/avatar/avatar.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    AvatarComponent,
  ],
  template: `
    <!-- Header -->
    <header class="sticky top-0 z-40 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div class="container mx-auto flex h-16 items-center justify-between px-4">
        <!-- Logo -->
        <a routerLink="/" class="flex items-center gap-2 font-bold text-xl text-primary">
          Need a Hero
        </a>

        <!-- Desktop Nav -->
        @if (breakpoint.isDesktop()) {
          <nav class="flex items-center gap-6">
            <a
              routerLink="/jobs"
              routerLinkActive="text-primary font-semibold"
              class="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Jobs
            </a>
            <a
              routerLink="/heroes"
              routerLinkActive="text-primary font-semibold"
              class="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Heroes
            </a>
          </nav>
        }

        <!-- Desktop Auth / User -->
        @if (breakpoint.isDesktop()) {
          <div class="flex items-center gap-3">
            @if (auth.isAuthenticated()) {
              <div class="relative">
                <button
                  type="button"
                  class="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-muted transition-colors"
                  (click)="toggleUserMenu()"
                >
                  <app-avatar
                    [src]="auth.currentUser()?.avatarUrl"
                    [name]="userDisplayName()"
                    size="sm"
                  />
                  <span class="text-sm font-medium">{{ auth.currentUser()?.firstName }}</span>
                  <lucide-icon [img]="ChevronDownIcon" [size]="16" class="text-muted-foreground" />
                </button>

                @if (userMenuOpen()) {
                  <div
                    class="absolute right-0 mt-2 w-48 rounded-lg border border-border bg-card shadow-lg py-1 z-50"
                  >
                    <a
                      routerLink="/dashboard"
                      class="flex items-center gap-2 px-4 py-2 text-sm text-card-foreground hover:bg-muted transition-colors"
                      (click)="userMenuOpen.set(false)"
                    >
                      <lucide-icon [img]="LayoutDashboardIcon" [size]="16" />
                      Dashboard
                    </a>
                    <a
                      routerLink="/dashboard/profile"
                      class="flex items-center gap-2 px-4 py-2 text-sm text-card-foreground hover:bg-muted transition-colors"
                      (click)="userMenuOpen.set(false)"
                    >
                      <lucide-icon [img]="UserIcon" [size]="16" />
                      Profile
                    </a>
                    <hr class="my-1 border-border" />
                    <button
                      type="button"
                      class="flex w-full items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-muted transition-colors"
                      (click)="logout()"
                    >
                      <lucide-icon [img]="LogOutIcon" [size]="16" />
                      Logout
                    </button>
                  </div>
                }
              </div>
            } @else {
              <button
                type="button"
                class="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
                (click)="login()"
              >
                Login
              </button>
              <button
                type="button"
                class="px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                (click)="register()"
              >
                Get Started
              </button>
            }
          </div>
        }

        <!-- Mobile Hamburger -->
        @if (!breakpoint.isDesktop()) {
          <button
            type="button"
            class="p-2 rounded-lg hover:bg-muted transition-colors"
            (click)="toggleMobileMenu()"
          >
            @if (mobileMenuOpen()) {
              <lucide-icon [img]="XIcon" [size]="24" />
            } @else {
              <lucide-icon [img]="MenuIcon" [size]="24" />
            }
          </button>
        }
      </div>

      <!-- Mobile Side Panel -->
      @if (!breakpoint.isDesktop() && mobileMenuOpen()) {
        <div class="fixed inset-0 z-50 top-16">
          <!-- Backdrop -->
          <div class="absolute inset-0 bg-black/50" (click)="mobileMenuOpen.set(false)"></div>

          <!-- Panel -->
          <nav class="absolute right-0 top-0 h-full w-72 bg-card border-l border-border shadow-xl p-6 overflow-y-auto">
            <div class="flex flex-col gap-4">
              <a
                routerLink="/jobs"
                routerLinkActive="text-primary font-semibold"
                class="text-base text-foreground hover:text-primary transition-colors py-2"
                (click)="mobileMenuOpen.set(false)"
              >
                Jobs
              </a>
              <a
                routerLink="/heroes"
                routerLinkActive="text-primary font-semibold"
                class="text-base text-foreground hover:text-primary transition-colors py-2"
                (click)="mobileMenuOpen.set(false)"
              >
                Heroes
              </a>

              <hr class="border-border" />

              @if (auth.isAuthenticated()) {
                <div class="flex items-center gap-3 py-2">
                  <app-avatar
                    [src]="auth.currentUser()?.avatarUrl"
                    [name]="userDisplayName()"
                    size="sm"
                  />
                  <span class="text-sm font-medium">{{ userDisplayName() }}</span>
                </div>
                <a
                  routerLink="/dashboard"
                  class="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors py-2"
                  (click)="mobileMenuOpen.set(false)"
                >
                  <lucide-icon [img]="LayoutDashboardIcon" [size]="16" />
                  Dashboard
                </a>
                <a
                  routerLink="/dashboard/profile"
                  class="flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors py-2"
                  (click)="mobileMenuOpen.set(false)"
                >
                  <lucide-icon [img]="UserIcon" [size]="16" />
                  Profile
                </a>
                <button
                  type="button"
                  class="flex items-center gap-2 text-sm text-destructive hover:text-destructive/80 transition-colors py-2"
                  (click)="logout()"
                >
                  <lucide-icon [img]="LogOutIcon" [size]="16" />
                  Logout
                </button>
              } @else {
                <button
                  type="button"
                  class="w-full px-4 py-2 text-sm font-medium rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
                  (click)="login()"
                >
                  Login
                </button>
                <button
                  type="button"
                  class="w-full px-4 py-2 text-sm font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                  (click)="register()"
                >
                  Get Started
                </button>
              }
            </div>
          </nav>
        </div>
      }
    </header>

    <!-- Main Content -->
    <main class="min-h-[calc(100vh-8rem)]">
      <router-outlet />
    </main>

    <!-- Footer -->
    <footer class="border-t border-border bg-card">
      <div class="container mx-auto px-4 py-8">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <div class="text-sm text-muted-foreground">
            &copy; {{ currentYear }} Need a Hero. All rights reserved.
          </div>
          <nav class="flex items-center gap-6">
            <a routerLink="/about" class="text-sm text-muted-foreground hover:text-foreground transition-colors">About</a>
            <a routerLink="/privacy" class="text-sm text-muted-foreground hover:text-foreground transition-colors">Privacy</a>
            <a routerLink="/terms" class="text-sm text-muted-foreground hover:text-foreground transition-colors">Terms</a>
            <a routerLink="/contact" class="text-sm text-muted-foreground hover:text-foreground transition-colors">Contact</a>
          </nav>
        </div>
      </div>
    </footer>
  `,
})
export class MainLayoutComponent {
  readonly auth = inject(AuthService);
  readonly breakpoint = inject(BreakpointService);

  readonly mobileMenuOpen = signal(false);
  readonly userMenuOpen = signal(false);

  readonly MenuIcon = Menu;
  readonly XIcon = X;
  readonly UserIcon = User;
  readonly LogOutIcon = LogOut;
  readonly LayoutDashboardIcon = LayoutDashboard;
  readonly ChevronDownIcon = ChevronDown;

  readonly currentYear = new Date().getFullYear();

  userDisplayName(): string {
    const user = this.auth.currentUser();
    if (!user) return '';
    return `${user.firstName} ${user.lastName}`;
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
    this.userMenuOpen.set(false);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update((v) => !v);
  }

  async login(): Promise<void> {
    this.mobileMenuOpen.set(false);
    await this.auth.login();
  }

  async register(): Promise<void> {
    this.mobileMenuOpen.set(false);
    await this.auth.register();
  }

  async logout(): Promise<void> {
    this.mobileMenuOpen.set(false);
    this.userMenuOpen.set(false);
    await this.auth.logout();
  }
}
