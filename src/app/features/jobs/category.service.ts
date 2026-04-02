import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { CategoryResponse, SkillResponse } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly api = inject(ApiService);

  getCategories(): Observable<CategoryResponse[]> {
    return this.api.get<CategoryResponse[]>('/categories');
  }

  getSkillsByCategory(categoryId: string): Observable<SkillResponse[]> {
    return this.api.get<SkillResponse[]>(`/categories/${categoryId}/skills`);
  }
}
