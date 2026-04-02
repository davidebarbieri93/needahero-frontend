import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  FileText,
  Users,
  Shield,
  CircleCheck,
  BadgeCheck,
  Percent,
  House,
  BookOpen,
  Monitor,
  Palette,
  PenTool,
  Sparkles,
} from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <!-- Hero Section -->
    <section class="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-secondary py-20 sm:py-32">
      <div class="absolute inset-0 bg-[url('data:image/svg+xml,...')] opacity-10"></div>
      <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight">
          Find Your Hero.<br />
          <span class="text-accent">Get It Done.</span>
        </h1>
        <p class="mt-6 text-lg sm:text-xl text-white/80 max-w-2xl mx-auto">
          Connect with skilled professionals ready to tackle any challenge
        </p>
        <div class="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            routerLink="/jobs/create"
            class="w-full sm:w-auto rounded-lg bg-white px-8 py-3 text-base font-semibold text-primary shadow-lg hover:bg-white/90 transition-all hover:shadow-xl"
          >
            Post a Job
          </a>
          <button
            type="button"
            (click)="auth.register()"
            class="w-full sm:w-auto rounded-lg border-2 border-white/30 bg-white/10 px-8 py-3 text-base font-semibold text-white backdrop-blur hover:bg-white/20 transition-all"
          >
            Become a Hero
          </button>
        </div>
      </div>
    </section>

    <!-- How It Works -->
    <section class="py-16 sm:py-24">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-3xl font-bold tracking-tight text-foreground">How It Works</h2>
          <p class="mt-2 text-muted-foreground">Four simple steps to get your job done</p>
        </div>
        <div class="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          @for (step of steps; track step.title) {
            <div class="relative text-center">
              <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <lucide-icon [img]="step.icon" [size]="32" />
              </div>
              <h3 class="mt-4 text-lg font-semibold text-foreground">{{ step.title }}</h3>
              <p class="mt-2 text-sm text-muted-foreground">{{ step.description }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- Popular Categories -->
    <section class="bg-muted/30 py-16 sm:py-24">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-3xl font-bold tracking-tight text-foreground">Popular Categories</h2>
          <p class="mt-2 text-muted-foreground">Find the right hero for any job</p>
        </div>
        <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          @for (cat of categories; track cat.name) {
            <a
              [routerLink]="['/jobs']"
              [queryParams]="{ categoryId: cat.id }"
              class="group flex flex-col items-center rounded-xl border border-border bg-card p-6 text-center shadow-sm hover:shadow-md hover:border-primary/30 transition-all"
            >
              <div class="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                <lucide-icon [img]="cat.icon" [size]="24" />
              </div>
              <h3 class="mt-3 text-sm font-semibold text-foreground">{{ cat.name }}</h3>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- Trust Signals -->
    <section class="py-16 sm:py-24">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="text-center">
          <h2 class="text-3xl font-bold tracking-tight text-foreground">Why Need a Hero?</h2>
        </div>
        <div class="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-3">
          @for (signal of trustSignals; track signal.title) {
            <div class="rounded-xl border border-border bg-card p-8 text-center shadow-sm">
              <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/10 text-secondary">
                <lucide-icon [img]="signal.icon" [size]="28" />
              </div>
              <h3 class="mt-4 text-lg font-semibold text-foreground">{{ signal.title }}</h3>
              <p class="mt-2 text-sm text-muted-foreground">{{ signal.description }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <!-- CTA Banner -->
    <section class="bg-gradient-to-r from-primary to-secondary py-16">
      <div class="mx-auto max-w-4xl px-4 text-center">
        <h2 class="text-3xl font-bold text-white">Ready to find your hero?</h2>
        <p class="mt-4 text-lg text-white/80">Join thousands of customers and heroes getting things done.</p>
        <div class="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          @if (!auth.isAuthenticated()) {
            <button
              type="button"
              (click)="auth.register()"
              class="w-full sm:w-auto rounded-lg bg-white px-8 py-3 text-base font-semibold text-primary hover:bg-white/90 transition-all shadow-lg"
            >
              Get Started Free
            </button>
          } @else {
            <a
              routerLink="/jobs/create"
              class="w-full sm:w-auto rounded-lg bg-white px-8 py-3 text-base font-semibold text-primary hover:bg-white/90 transition-all shadow-lg"
            >
              Post a Job
            </a>
          }
        </div>
      </div>
    </section>
  `,
})
export class LandingComponent {
  readonly auth = inject(AuthService);

  // Icon references
  readonly FileTextIcon = FileText;
  readonly UsersIcon = Users;
  readonly ShieldIcon = Shield;
  readonly CircleCheckIcon = CircleCheck;
  readonly BadgeCheckIcon = BadgeCheck;
  readonly PercentIcon = Percent;
  readonly HouseIcon = House;
  readonly BookOpenIcon = BookOpen;
  readonly MonitorIcon = Monitor;
  readonly PaletteIcon = Palette;
  readonly PenToolIcon = PenTool;
  readonly SparklesIcon = Sparkles;

  readonly steps = [
    {
      icon: FileText,
      title: 'Post',
      description: 'Describe what you need done',
    },
    {
      icon: Users,
      title: 'Match',
      description: 'Review proposals from skilled heroes',
    },
    {
      icon: Shield,
      title: 'Escrow',
      description: 'Pay securely — funds held until completion',
    },
    {
      icon: CircleCheck,
      title: 'Deliver',
      description: 'Approve the work and release payment',
    },
  ];

  readonly categories = [
    { id: 'home-repair', name: 'Home Repair', icon: House },
    { id: 'tutoring', name: 'Tutoring', icon: BookOpen },
    { id: 'tech-support', name: 'Tech Support', icon: Monitor },
    { id: 'design', name: 'Design', icon: Palette },
    { id: 'writing', name: 'Writing', icon: PenTool },
    { id: 'cleaning', name: 'Cleaning', icon: Sparkles },
  ];

  readonly trustSignals = [
    {
      icon: Shield,
      title: 'Secure Escrow',
      description: 'Your payment is held safely until you approve the work. No surprises.',
    },
    {
      icon: BadgeCheck,
      title: 'Verified Professionals',
      description: 'Every hero is reviewed and rated by real customers. Quality you can trust.',
    },
    {
      icon: Percent,
      title: 'Fair Commission',
      description: 'Transparent pricing with competitive rates. Heroes keep more of what they earn.',
    },
  ];
}
