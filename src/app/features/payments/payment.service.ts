import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { PaymentIntentResponse, PaymentResponse } from '../../core/models';

@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly api = inject(ApiService);

  createPaymentIntent(jobId: string): Observable<PaymentIntentResponse> {
    return this.api.post<PaymentIntentResponse>(`/payments/jobs/${jobId}/intent`);
  }

  getPaymentForJob(jobId: string): Observable<PaymentResponse> {
    return this.api.get<PaymentResponse>(`/payments/jobs/${jobId}`);
  }
}
