import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  PagedResponse,
  HeroSearchResponse,
  HeroProfileResponse,
  HeroFilters,
  CreateHeroProfileRequest,
  UpdateHeroProfileRequest,
  StripeOnboardRequest,
  StripeOnboardResponse,
  StripeStatusResponse,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class HeroService {
  private readonly api = inject(ApiService);

  searchHeroes(filters: HeroFilters, page?: number, size?: number): Observable<PagedResponse<HeroSearchResponse>> {
    const params: Record<string, string | number | boolean | string[]> = {
      sort: filters.sort,
      direction: filters.direction,
    };

    if (filters.categoryId) params['categoryId'] = filters.categoryId;
    if (filters.skillIds?.length) params['skillIds'] = filters.skillIds;
    if (filters.city) params['city'] = filters.city;
    if (filters.province) params['province'] = filters.province;
    if (filters.minRating !== undefined && filters.minRating !== null) params['minRating'] = filters.minRating;
    if (filters.search) params['search'] = filters.search;
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<HeroSearchResponse>>('/heroes', params);
  }

  getHeroProfile(heroId: string): Observable<HeroProfileResponse> {
    return this.api.get<HeroProfileResponse>(`/heroes/${heroId}`);
  }

  getOwnProfile(): Observable<HeroProfileResponse> {
    return this.api.get<HeroProfileResponse>('/heroes/profile');
  }

  createProfile(request: CreateHeroProfileRequest): Observable<HeroProfileResponse> {
    return this.api.post<HeroProfileResponse>('/heroes/profile', request);
  }

  updateProfile(request: UpdateHeroProfileRequest): Observable<HeroProfileResponse> {
    return this.api.put<HeroProfileResponse>('/heroes/profile', request);
  }

  startStripeOnboarding(request: StripeOnboardRequest): Observable<StripeOnboardResponse> {
    return this.api.post<StripeOnboardResponse>('/heroes/stripe/onboard', request);
  }

  getStripeStatus(): Observable<StripeStatusResponse> {
    return this.api.get<StripeStatusResponse>('/heroes/stripe/status');
  }
}
