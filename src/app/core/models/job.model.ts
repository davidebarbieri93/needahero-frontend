import { JobStatus } from './common.model';
import { UserSummary, CategoryResponse, SkillResponse } from './user.model';
import { ProposalResponse } from './proposal.model';
import { PaymentResponse } from './payment.model';

export interface CreateJobRequest {
  title: string;
  description: string;
  categoryId: string;
  skillIds?: string[];
  city?: string;
  province?: string;
  remote?: boolean;
  budgetMin?: number;
  budgetMax?: number;
}

export interface UpdateJobRequest {
  title?: string;
  description?: string;
  categoryId?: string;
  skillIds?: string[];
  city?: string;
  province?: string;
  remote?: boolean;
  budgetMin?: number;
  budgetMax?: number;
}

export interface JobResponse {
  id: string;
  title: string;
  description: string;
  status: JobStatus;
  customer: UserSummary;
  category: CategoryResponse;
  skills?: SkillResponse[];
  city?: string;
  province?: string;
  remote?: boolean;
  budgetMin?: number;
  budgetMax?: number;
  proposalCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface JobDetailResponse extends JobResponse {
  acceptedProposal?: ProposalResponse;
  payment?: PaymentResponse;
}

export interface JobFilters {
  categoryId?: string;
  skillIds?: string[];
  city?: string;
  province?: string;
  remote?: boolean;
  budgetMin?: number;
  budgetMax?: number;
  status?: string;
  search?: string;
  sort: string;
  direction: 'asc' | 'desc';
}
