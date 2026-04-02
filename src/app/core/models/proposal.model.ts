import { ProposalStatus } from './common.model';
import { HeroSummary } from './hero.model';

export interface CreateProposalRequest {
  coverLetter: string;
  proposedPrice: number;
  estimatedDays?: number;
}

export interface ProposalResponse {
  id: string;
  jobId: string;
  jobTitle?: string;
  hero: HeroSummary;
  coverLetter: string;
  proposedPrice: number;
  estimatedDays?: number;
  status: ProposalStatus;
  createdAt: string;
}
