import { SkillResponse } from './user.model';

export interface CreateHeroProfileRequest {
  headline: string;
  bio: string;
  city: string;
  province: string;
  hourlyRate?: number;
  skillIds?: string[];
}

export interface UpdateHeroProfileRequest {
  headline?: string;
  bio?: string;
  city?: string;
  province?: string;
  hourlyRate?: number;
  skillIds?: string[];
}

export interface HeroProfileResponse {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email?: string;
  avatarUrl?: string;
  headline: string;
  bio: string;
  city: string;
  province: string;
  hourlyRate?: number;
  skills?: SkillResponse[];
  averageRating: number;
  totalReviews: number;
  completedJobs: number;
  stripeOnboardingComplete?: boolean;
  createdAt: string;
}

export interface HeroSearchResponse {
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  headline: string;
  city: string;
  province: string;
  hourlyRate?: number;
  skills?: SkillResponse[];
  averageRating: number;
  totalReviews: number;
  completedJobs: number;
}

export interface HeroSummary {
  userId: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  headline: string;
  averageRating: number;
  completedJobs: number;
}

export interface StripeOnboardRequest {
  returnUrl: string;
  refreshUrl: string;
}

export interface StripeOnboardResponse {
  onboardingUrl: string;
}

export interface StripeStatusResponse {
  hasAccount: boolean;
  chargesEnabled: boolean;
  payoutsEnabled: boolean;
  onboardingComplete: boolean;
}

export interface HeroFilters {
  categoryId?: string;
  skillIds?: string[];
  city?: string;
  province?: string;
  minRating?: number;
  search?: string;
  sort: string;
  direction: 'asc' | 'desc';
}
