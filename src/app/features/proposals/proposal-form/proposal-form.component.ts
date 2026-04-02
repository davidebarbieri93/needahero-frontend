import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProposalResponse, CreateProposalRequest } from '../../../core/models/proposal.model';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-proposal-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <h1 class="text-2xl font-bold text-foreground mb-6">Submit a Proposal</h1>

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-6">
        <div>
          <label class="block text-sm font-medium text-foreground mb-1">Cover Letter *</label>
          <textarea formControlName="coverLetter" rows="8" placeholder="Explain why you're the right hero for this job..."
                    class="w-full rounded-md border border-input bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"></textarea>
          <p class="mt-1 text-xs text-muted-foreground">Minimum 50 characters</p>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Your Price (&euro;) *</label>
            <input formControlName="proposedPrice" type="number" min="1"
                   class="w-full rounded-md border border-input bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Estimated Days</label>
            <input formControlName="estimatedDays" type="number" min="1"
                   class="w-full rounded-md border border-input bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <button type="button" (click)="goBack()"
                  class="rounded-md border border-input px-4 py-2 text-sm font-medium hover:bg-muted transition-colors">
            Cancel
          </button>
          <button type="submit" [disabled]="form.invalid || submitting()"
                  class="rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors">
            @if (submitting()) { Submitting... } @else { Submit Proposal }
          </button>
        </div>
      </form>
    </div>
  `,
})
export class ProposalFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notification = inject(NotificationService);

  readonly submitting = signal(false);
  private jobId = '';

  readonly form = this.fb.group({
    coverLetter: ['', [Validators.required, Validators.minLength(50), Validators.maxLength(3000)]],
    proposedPrice: [null as number | null, [Validators.required, Validators.min(1)]],
    estimatedDays: [null as number | null, [Validators.min(1)]],
  });

  ngOnInit(): void {
    this.jobId = this.route.snapshot.paramMap.get('jobId')!;
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;
    this.submitting.set(true);
    try {
      const val = this.form.value;
      const body: CreateProposalRequest = {
        coverLetter: val.coverLetter!,
        proposedPrice: val.proposedPrice!,
        estimatedDays: val.estimatedDays || undefined,
      };
      await firstValueFrom(this.api.post<ProposalResponse>(`/jobs/${this.jobId}/proposals`, body));
      this.notification.success('Proposal submitted successfully!');
      this.router.navigate(['/jobs', this.jobId]);
    } finally {
      this.submitting.set(false);
    }
  }

  goBack(): void {
    this.router.navigate(['/jobs', this.jobId]);
  }
}
