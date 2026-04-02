import { UserSummary } from './user.model';

export interface CreateReviewRequest {
  rating: number;
  comment?: string;
}

export interface ReviewResponse {
  id: string;
  jobId: string;
  jobTitle?: string;
  reviewer: UserSummary;
  hero: UserSummary;
  rating: number;
  comment?: string;
  createdAt: string;
}
