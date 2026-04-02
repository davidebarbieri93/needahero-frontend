import { UserRole } from './common.model';

export interface UserResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarUrl?: string;
  role: UserRole;
  hasHeroProfile?: boolean;
  createdAt: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface UserSummary {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
}

export interface CategoryResponse {
  id: string;
  name: string;
  description?: string;
  iconUrl?: string;
  sortOrder: number;
  skillCount?: number;
}

export interface SkillResponse {
  id: string;
  name: string;
  categoryId: string;
}
