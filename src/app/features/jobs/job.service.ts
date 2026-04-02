import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  PagedResponse,
  JobResponse,
  JobDetailResponse,
  JobFilters,
  CreateJobRequest,
  UpdateJobRequest,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class JobService {
  private readonly api = inject(ApiService);

  searchJobs(filters: JobFilters, page: number, size: number): Observable<PagedResponse<JobResponse>> {
    const params: Record<string, string | number | boolean | string[]> = {
      page,
      size,
      sort: filters.sort,
      direction: filters.direction,
    };

    if (filters.categoryId) params['categoryId'] = filters.categoryId;
    if (filters.skillIds?.length) params['skillIds'] = filters.skillIds;
    if (filters.city) params['city'] = filters.city;
    if (filters.province) params['province'] = filters.province;
    if (filters.remote !== undefined && filters.remote !== null) params['remote'] = filters.remote;
    if (filters.budgetMin !== undefined && filters.budgetMin !== null) params['budgetMin'] = filters.budgetMin;
    if (filters.budgetMax !== undefined && filters.budgetMax !== null) params['budgetMax'] = filters.budgetMax;
    if (filters.status) params['status'] = filters.status;
    if (filters.search) params['search'] = filters.search;

    return this.api.get<PagedResponse<JobResponse>>('/jobs', params);
  }

  getJob(jobId: string): Observable<JobDetailResponse> {
    return this.api.get<JobDetailResponse>(`/jobs/${jobId}`);
  }

  createJob(request: CreateJobRequest): Observable<JobResponse> {
    return this.api.post<JobResponse>('/jobs', request);
  }

  updateJob(jobId: string, request: UpdateJobRequest): Observable<JobResponse> {
    return this.api.put<JobResponse>(`/jobs/${jobId}`, request);
  }

  publishJob(jobId: string): Observable<JobResponse> {
    return this.api.post<JobResponse>(`/jobs/${jobId}/publish`);
  }

  cancelJob(jobId: string): Observable<JobResponse> {
    return this.api.post<JobResponse>(`/jobs/${jobId}/cancel`);
  }

  completeJob(jobId: string): Observable<JobResponse> {
    return this.api.post<JobResponse>(`/jobs/${jobId}/complete`);
  }

  getMyJobs(status?: string, page?: number, size?: number): Observable<PagedResponse<JobResponse>> {
    const params: Record<string, string | number> = {};
    if (status) params['status'] = status;
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<JobResponse>>('/jobs/my', params);
  }
}
