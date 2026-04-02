import { Injectable, inject, signal, computed } from '@angular/core';
import { ApiService } from '../../core/services/api.service';
import { JobResponse, JobFilters } from '../../core/models/job.model';
import { PagedResponse } from '../../core/models/common.model';
import { firstValueFrom } from 'rxjs';

const DEFAULT_FILTERS: JobFilters = {
  sort: 'createdAt',
  direction: 'desc',
};

@Injectable({ providedIn: 'root' })
export class JobListStore {
  private readonly api = inject(ApiService);

  readonly jobs = signal<JobResponse[]>([]);
  readonly filters = signal<JobFilters>(DEFAULT_FILTERS);
  readonly loading = signal(false);
  readonly pagination = signal({ page: 0, size: 20, totalElements: 0, totalPages: 0 });
  readonly hasJobs = computed(() => this.jobs().length > 0);

  async loadJobs(page = 0): Promise<void> {
    this.loading.set(true);
    try {
      const f = this.filters();
      const params: Record<string, any> = {
        page,
        size: this.pagination().size,
        sort: f.sort,
        direction: f.direction,
      };
      if (f.categoryId) params['categoryId'] = f.categoryId;
      if (f.skillIds?.length) params['skillIds'] = f.skillIds;
      if (f.city) params['city'] = f.city;
      if (f.province) params['province'] = f.province;
      if (f.remote !== undefined) params['remote'] = f.remote;
      if (f.budgetMin !== undefined) params['budgetMin'] = f.budgetMin;
      if (f.budgetMax !== undefined) params['budgetMax'] = f.budgetMax;
      if (f.status) params['status'] = f.status;
      if (f.search) params['search'] = f.search;

      const res = await firstValueFrom(
        this.api.get<PagedResponse<JobResponse>>('/jobs', params)
      );
      this.jobs.set(res.content);
      this.pagination.set({
        page: res.page,
        size: res.size,
        totalElements: res.totalElements,
        totalPages: res.totalPages,
      });
    } finally {
      this.loading.set(false);
    }
  }

  updateFilters(filters: Partial<JobFilters>): void {
    this.filters.update(f => ({ ...f, ...filters }));
    this.loadJobs(0);
  }

  setPage(page: number): void {
    this.loadJobs(page);
  }

  resetFilters(): void {
    this.filters.set(DEFAULT_FILTERS);
    this.loadJobs(0);
  }
}
