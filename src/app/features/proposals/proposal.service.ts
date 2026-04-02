import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  PagedResponse,
  ProposalResponse,
  CreateProposalRequest,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class ProposalService {
  private readonly api = inject(ApiService);

  getProposalsForJob(jobId: string, page?: number, size?: number): Observable<PagedResponse<ProposalResponse>> {
    const params: Record<string, number> = {};
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<ProposalResponse>>(`/jobs/${jobId}/proposals`, params);
  }

  submitProposal(jobId: string, request: CreateProposalRequest): Observable<ProposalResponse> {
    return this.api.post<ProposalResponse>(`/jobs/${jobId}/proposals`, request);
  }

  getMyProposals(status?: string, page?: number, size?: number): Observable<PagedResponse<ProposalResponse>> {
    const params: Record<string, string | number> = {};
    if (status) params['status'] = status;
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<ProposalResponse>>('/proposals/my', params);
  }

  acceptProposal(proposalId: string): Observable<ProposalResponse> {
    return this.api.post<ProposalResponse>(`/proposals/${proposalId}/accept`);
  }

  rejectProposal(proposalId: string): Observable<ProposalResponse> {
    return this.api.post<ProposalResponse>(`/proposals/${proposalId}/reject`);
  }

  withdrawProposal(proposalId: string): Observable<void> {
    return this.api.delete<void>(`/proposals/${proposalId}`);
  }
}
