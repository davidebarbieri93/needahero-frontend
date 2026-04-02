import { Component, inject, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import {
  LucideAngularModule,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from 'lucide-angular';
import { Subscription, firstValueFrom } from 'rxjs';
import { JobService } from '../job.service';
import { CategoryService } from '../category.service';
import { NotificationService } from '../../../core/services/notification.service';
import {
  CategoryResponse,
  SkillResponse,
  CreateJobRequest,
} from '../../../core/models';
import { BadgeComponent } from '../../../shared/components/badge/badge.component';
import { PriceDisplayComponent } from '../../../shared/components/price-display/price-display.component';

const STORAGE_KEY = 'needahero-job-create';

@Component({
  selector: 'app-job-create',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    LucideAngularModule,
    BadgeComponent,
    PriceDisplayComponent,
  ],
  template: `
    <div class="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <!-- Header -->
      @if (currentStep() < 5) {
        <div class="mb-8 text-center">
          <h1 class="text-2xl font-bold text-foreground sm:text-3xl">Post a New Job</h1>
          <p class="mt-1 text-sm text-muted-foreground">Describe what you need and find the perfect hero.</p>
        </div>
      }

      <!-- Progress indicator -->
      @if (currentStep() < 5) {
        <div class="mb-10">
          <!-- Step dots -->
          <div class="flex items-center justify-center gap-2">
            @for (label of stepLabels; track label; let i = $index) {
              <div class="flex items-center">
                <!-- Dot -->
                <div
                  class="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-all"
                  [class]="stepDotClass(i)"
                >
                  @if (i < currentStep()) {
                    <lucide-icon [img]="CheckIcon" [size]="16" />
                  } @else {
                    {{ i + 1 }}
                  }
                </div>

                <!-- Connector line (not after last) -->
                @if (i < stepLabels.length - 1) {
                  <div
                    class="mx-1 h-0.5 w-8 sm:w-12 transition-colors"
                    [class]="i < currentStep() ? 'bg-primary' : 'bg-border'"
                  ></div>
                }
              </div>
            }
          </div>
          <!-- Step label -->
          <p class="mt-3 text-center text-sm font-medium text-muted-foreground">
            Step {{ currentStep() + 1 }}: {{ stepLabels[currentStep()] }}
          </p>
        </div>
      }

      <form [formGroup]="form">
        <!-- ===================== STEP 1: Category ===================== -->
        @if (currentStep() === 0) {
          <div class="space-y-4">
            <h2 class="text-lg font-semibold text-foreground">What type of job is this?</h2>
            <p class="text-sm text-muted-foreground">Choose the category that best fits your job.</p>

            <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
              @for (cat of categories(); track cat.id) {
                <button
                  type="button"
                  (click)="selectCategory(cat)"
                  class="group relative rounded-xl border-2 p-4 text-left transition-all"
                  [class]="form.value['categoryId'] === cat.id
                    ? 'border-primary bg-primary/5 shadow-sm'
                    : 'border-border hover:border-primary/30 hover:shadow-sm'"
                >
                  @if (form.value['categoryId'] === cat.id) {
                    <div class="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <lucide-icon [img]="CheckIcon" [size]="12" />
                    </div>
                  }
                  <h3 class="text-sm font-semibold text-foreground">{{ cat.name }}</h3>
                  @if (cat.description) {
                    <p class="mt-1 text-xs text-muted-foreground line-clamp-2">{{ cat.description }}</p>
                  }
                </button>
              }
            </div>

            @if (form.controls['categoryId'].touched && form.controls['categoryId'].invalid) {
              <p class="text-xs text-destructive">Please select a category.</p>
            }
          </div>
        }

        <!-- ===================== STEP 2: Title & Description ===================== -->
        @if (currentStep() === 1) {
          <div class="space-y-5">
            <h2 class="text-lg font-semibold text-foreground">Describe your job</h2>

            <!-- Title -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-foreground">
                Job Title <span class="text-destructive">*</span>
              </label>
              <input
                formControlName="title"
                type="text"
                placeholder="e.g. Fix leaking kitchen faucet"
                class="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
              />
              @if (form.controls['title'].touched && form.controls['title'].errors) {
                <p class="mt-1 text-xs text-destructive">
                  @if (form.controls['title'].errors['required']) {
                    Title is required.
                  } @else if (form.controls['title'].errors['minlength']) {
                    Title must be at least 5 characters.
                  }
                </p>
              }
            </div>

            <!-- Description -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-foreground">
                Description <span class="text-destructive">*</span>
              </label>
              <textarea
                formControlName="description"
                rows="8"
                placeholder="Provide a detailed description of what you need done, including any specific requirements or preferences..."
                class="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20 resize-y"
              ></textarea>
              @if (form.controls['description'].touched && form.controls['description'].errors) {
                <p class="mt-1 text-xs text-destructive">
                  @if (form.controls['description'].errors['required']) {
                    Description is required.
                  } @else if (form.controls['description'].errors['minlength']) {
                    Description must be at least 20 characters.
                  }
                </p>
              }
            </div>
          </div>
        }

        <!-- ===================== STEP 3: Requirements ===================== -->
        @if (currentStep() === 2) {
          <div class="space-y-5">
            <h2 class="text-lg font-semibold text-foreground">Requirements & Details</h2>

            <!-- Skills -->
            @if (availableSkills().length > 0) {
              <div>
                <label class="mb-1.5 block text-sm font-medium text-foreground">Required Skills</label>
                <div class="flex flex-wrap gap-2">
                  @for (skill of availableSkills(); track skill.id) {
                    <button
                      type="button"
                      (click)="toggleSkill(skill.id)"
                      class="rounded-full border px-3 py-1 text-xs font-medium transition-all"
                      [class]="isSkillSelected(skill.id)
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border text-muted-foreground hover:border-primary/30'"
                    >
                      {{ skill.name }}
                      @if (isSkillSelected(skill.id)) {
                        <span class="ml-1">&times;</span>
                      }
                    </button>
                  }
                </div>
              </div>
            }

            <!-- Location -->
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label class="mb-1.5 block text-sm font-medium text-foreground">City</label>
                <input
                  formControlName="city"
                  type="text"
                  placeholder="e.g. Milan"
                  class="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>
              <div>
                <label class="mb-1.5 block text-sm font-medium text-foreground">Province</label>
                <input
                  formControlName="province"
                  type="text"
                  placeholder="e.g. MI"
                  class="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>
            </div>

            <!-- Remote toggle -->
            <label class="flex cursor-pointer items-center gap-3">
              <input
                formControlName="remote"
                type="checkbox"
                class="h-4 w-4 rounded border-input text-primary accent-primary focus:ring-ring/20"
              />
              <span class="text-sm font-medium text-foreground">This job can be done remotely</span>
            </label>

            <!-- Budget -->
            <div>
              <label class="mb-1.5 block text-sm font-medium text-foreground">Budget Range (&euro;)</label>
              <div class="flex items-center gap-3">
                <input
                  formControlName="budgetMin"
                  type="number"
                  placeholder="Min"
                  min="0"
                  class="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
                <span class="text-sm text-muted-foreground">&ndash;</span>
                <input
                  formControlName="budgetMax"
                  type="number"
                  placeholder="Max"
                  min="0"
                  class="w-full rounded-lg border border-input bg-background px-4 py-2.5 text-sm placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/20"
                />
              </div>
            </div>
          </div>
        }

        <!-- ===================== STEP 4: Review ===================== -->
        @if (currentStep() === 3) {
          <div class="space-y-6">
            <h2 class="text-lg font-semibold text-foreground">Review your job posting</h2>
            <p class="text-sm text-muted-foreground">Double-check everything before publishing.</p>

            <div class="rounded-xl border border-border bg-card p-6 shadow-sm space-y-5">
              <!-- Category -->
              <div>
                <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Category</span>
                <p class="mt-0.5 text-sm font-semibold text-primary">{{ selectedCategoryName() }}</p>
              </div>

              <!-- Title -->
              <div>
                <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Title</span>
                <p class="mt-0.5 text-base font-semibold text-foreground">{{ form.value['title'] }}</p>
              </div>

              <!-- Description -->
              <div>
                <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Description</span>
                <p class="mt-0.5 text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{{ form.value['description'] }}</p>
              </div>

              <!-- Skills -->
              @if (selectedSkillNames().length > 0) {
                <div>
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Skills</span>
                  <div class="mt-1 flex flex-wrap gap-2">
                    @for (name of selectedSkillNames(); track name) {
                      <span class="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">{{ name }}</span>
                    }
                  </div>
                </div>
              }

              <!-- Location -->
              @if (form.value['city'] || form.value['remote']) {
                <div>
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Location</span>
                  <div class="mt-0.5 flex items-center gap-2">
                    @if (form.value['city']) {
                      <span class="text-sm text-foreground">
                        {{ form.value['city'] }}{{ form.value['province'] ? ', ' + form.value['province'] : '' }}
                      </span>
                    }
                    @if (form.value['remote']) {
                      <app-badge label="Remote" variant="info" />
                    }
                  </div>
                </div>
              }

              <!-- Budget -->
              @if (form.value['budgetMin'] || form.value['budgetMax']) {
                <div>
                  <span class="text-xs font-medium uppercase tracking-wide text-muted-foreground">Budget</span>
                  <div class="mt-0.5">
                    <app-price-display [min]="form.value['budgetMin'] ?? undefined" [max]="form.value['budgetMax'] ?? undefined" />
                  </div>
                </div>
              }
            </div>
          </div>
        }

        <!-- ===================== STEP 5: Success ===================== -->
        @if (currentStep() === 4) {
          <div class="flex flex-col items-center justify-center py-16 text-center">
            <div class="flex h-20 w-20 items-center justify-center rounded-full bg-secondary/10 text-secondary mb-6">
              <lucide-icon [img]="SparklesIcon" [size]="40" />
            </div>
            <h2 class="text-2xl font-bold text-foreground">Your job is live!</h2>
            <p class="mt-2 max-w-md text-sm text-muted-foreground">
              Heroes can now see your listing and submit proposals. You'll be notified when someone applies.
            </p>
            <div class="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                [routerLink]="['/jobs', createdJobId()]"
                class="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors"
              >
                View Your Job
              </a>
              <a
                routerLink="/jobs"
                class="inline-flex items-center justify-center rounded-lg border border-border px-6 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
              >
                Browse Jobs
              </a>
            </div>
          </div>
        }

        <!-- Navigation buttons (not shown on success step) -->
        @if (currentStep() < 4) {
          <div class="mt-8 flex items-center justify-between border-t border-border pt-6">
            <button
              type="button"
              (click)="prevStep()"
              [class.invisible]="currentStep() === 0"
              class="inline-flex items-center gap-1.5 rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              <lucide-icon [img]="ChevronLeftIcon" [size]="16" />
              Back
            </button>

            @if (currentStep() < 3) {
              <button
                type="button"
                (click)="nextStep()"
                [disabled]="!canAdvance()"
                class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
                <lucide-icon [img]="ChevronRightIcon" [size]="16" />
              </button>
            } @else {
              <button
                type="button"
                (click)="onSubmit()"
                [disabled]="submitting()"
                class="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                @if (submitting()) {
                  <div class="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"></div>
                  Publishing...
                } @else {
                  Publish Job
                }
              </button>
            }
          </div>
        }
      </form>
    </div>
  `,
})
export class JobCreateComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly jobService = inject(JobService);
  private readonly categoryService = inject(CategoryService);
  private readonly notification = inject(NotificationService);

  private formSub?: Subscription;

  // Icons
  readonly CheckIcon = Check;
  readonly ChevronLeftIcon = ChevronLeft;
  readonly ChevronRightIcon = ChevronRight;
  readonly SparklesIcon = Sparkles;
  readonly XIcon = X;

  // State
  readonly currentStep = signal(0);
  readonly categories = signal<CategoryResponse[]>([]);
  readonly availableSkills = signal<SkillResponse[]>([]);
  readonly selectedSkillIds = signal<string[]>([]);
  readonly submitting = signal(false);
  readonly createdJobId = signal<string>('');

  readonly stepLabels = ['Category', 'Details', 'Requirements', 'Review'];

  // Typed form group
  readonly form: FormGroup = this.fb.group({
    categoryId: ['', Validators.required],
    title: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(200)]],
    description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(4000)]],
    city: [''],
    province: [''],
    remote: [false],
    budgetMin: [null as number | null],
    budgetMax: [null as number | null],
  });

  readonly selectedCategoryName = computed(() => {
    const catId = this.form.value['categoryId'];
    const cat = this.categories().find(c => c.id === catId);
    return cat?.name ?? '';
  });

  readonly selectedSkillNames = computed(() => {
    const ids = this.selectedSkillIds();
    return this.availableSkills()
      .filter(s => ids.includes(s.id))
      .map(s => s.name);
  });

  ngOnInit(): void {
    this.loadCategories();
    this.restoreFormState();

    // Persist form changes to sessionStorage
    this.formSub = this.form.valueChanges.subscribe(() => {
      this.saveFormState();
    });
  }

  ngOnDestroy(): void {
    this.formSub?.unsubscribe();
  }

  private loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        // If a category was already selected (from session), load its skills
        const savedCatId = this.form.value['categoryId'];
        if (savedCatId) {
          this.loadSkillsForCategory(savedCatId);
        }
      },
    });
  }

  private loadSkillsForCategory(categoryId: string): void {
    this.categoryService.getSkillsByCategory(categoryId).subscribe({
      next: (skills) => this.availableSkills.set(skills),
    });
  }

  private saveFormState(): void {
    const state = {
      form: this.form.value,
      step: this.currentStep(),
      skillIds: this.selectedSkillIds(),
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  private restoreFormState(): void {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    try {
      const state = JSON.parse(saved);
      if (state.form) {
        this.form.patchValue(state.form);
      }
      if (typeof state.step === 'number' && state.step < 4) {
        this.currentStep.set(state.step);
      }
      if (Array.isArray(state.skillIds)) {
        this.selectedSkillIds.set(state.skillIds);
      }
    } catch {
      // Corrupted data; ignore
    }
  }

  selectCategory(cat: CategoryResponse): void {
    this.form.patchValue({ categoryId: cat.id });
    this.selectedSkillIds.set([]);
    this.loadSkillsForCategory(cat.id);
  }

  toggleSkill(skillId: string): void {
    this.selectedSkillIds.update(ids =>
      ids.includes(skillId) ? ids.filter(id => id !== skillId) : [...ids, skillId],
    );
    this.saveFormState();
  }

  isSkillSelected(skillId: string): boolean {
    return this.selectedSkillIds().includes(skillId);
  }

  canAdvance(): boolean {
    switch (this.currentStep()) {
      case 0:
        return !!this.form.value['categoryId'];
      case 1:
        return this.form.controls['title'].valid && this.form.controls['description'].valid;
      case 2:
        return true; // Requirements are all optional
      default:
        return false;
    }
  }

  nextStep(): void {
    // Mark fields as touched for the current step to trigger validation messages
    if (this.currentStep() === 1) {
      this.form.controls['title'].markAsTouched();
      this.form.controls['description'].markAsTouched();
    }
    if (this.canAdvance()) {
      this.currentStep.update(s => s + 1);
      this.saveFormState();
    }
  }

  prevStep(): void {
    this.currentStep.update(s => Math.max(0, s - 1));
    this.saveFormState();
  }

  stepDotClass(stepIndex: number): string {
    if (stepIndex < this.currentStep()) {
      return 'bg-primary text-primary-foreground';
    }
    if (stepIndex === this.currentStep()) {
      return 'bg-primary text-primary-foreground ring-4 ring-primary/20';
    }
    return 'bg-muted text-muted-foreground';
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.submitting()) return;
    this.submitting.set(true);

    try {
      const val = this.form.value;
      const request: CreateJobRequest = {
        title: val.title!,
        description: val.description!,
        categoryId: val.categoryId!,
        skillIds: this.selectedSkillIds().length > 0 ? this.selectedSkillIds() : undefined,
        city: val.city || undefined,
        province: val.province || undefined,
        remote: val.remote || undefined,
        budgetMin: val.budgetMin ?? undefined,
        budgetMax: val.budgetMax ?? undefined,
      };

      // Create the job (returns DRAFT)
      const created = await firstValueFrom(this.jobService.createJob(request));

      // Immediately publish it
      await firstValueFrom(this.jobService.publishJob(created.id));

      // Clean up and go to success step
      sessionStorage.removeItem(STORAGE_KEY);
      this.createdJobId.set(created.id);
      this.currentStep.set(4);
      this.notification.success('Job published successfully!');
    } catch {
      this.notification.error('Failed to publish job. Please try again.');
    } finally {
      this.submitting.set(false);
    }
  }
}
