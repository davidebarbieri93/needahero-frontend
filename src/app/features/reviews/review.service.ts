import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  PagedResponse,
  CreateReviewRequest,
  ReviewResponse,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly api = inject(ApiService);

  createReview(jobId: string, request: CreateReviewRequest): Observable<ReviewResponse> {
    return this.api.post<ReviewResponse>(`/jobs/${jobId}/reviews`, request);
  }

  getHeroReviews(heroId: string, page?: number, size?: number): Observable<PagedResponse<ReviewResponse>> {
    const params: Record<string, number> = {};
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<ReviewResponse>>(`/heroes/${heroId}/reviews`, params);
  }
}
