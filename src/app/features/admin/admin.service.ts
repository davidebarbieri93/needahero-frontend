import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  PagedResponse,
  AdminDashboardResponse,
  JobResponse,
  PaymentResponse,
  UserResponse,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = inject(ApiService);

  getDashboard(): Observable<AdminDashboardResponse> {
    return this.api.get<AdminDashboardResponse>('/admin/dashboard');
  }

  listJobs(status?: string, search?: string, page?: number, size?: number): Observable<PagedResponse<JobResponse>> {
    const params: Record<string, string | number> = {};
    if (status) params['status'] = status;
    if (search) params['search'] = search;
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<JobResponse>>('/admin/jobs', params);
  }

  cancelJob(jobId: string): Observable<JobResponse> {
    return this.api.post<JobResponse>(`/admin/jobs/${jobId}/cancel`);
  }

  listPayments(status?: string, page?: number, size?: number): Observable<PagedResponse<PaymentResponse>> {
    const params: Record<string, string | number> = {};
    if (status) params['status'] = status;
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<PaymentResponse>>('/admin/payments', params);
  }

  refundPayment(paymentId: string): Observable<PaymentResponse> {
    return this.api.post<PaymentResponse>(`/admin/payments/${paymentId}/refund`);
  }

  listUsers(role?: string, search?: string, page?: number, size?: number): Observable<PagedResponse<UserResponse>> {
    const params: Record<string, string | number> = {};
    if (role) params['role'] = role;
    if (search) params['search'] = search;
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<UserResponse>>('/admin/users', params);
  }
}
