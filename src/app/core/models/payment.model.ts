import { PaymentStatus } from './common.model';
import { UserSummary } from './user.model';

export interface PaymentIntentResponse {
  paymentId: string;
  clientSecret: string;
  amount: number;
  platformFee?: number;
  heroAmount?: number;
  currency: string;
}

export interface PaymentResponse {
  id: string;
  jobId: string;
  customer?: UserSummary;
  hero?: UserSummary;
  amount: number;
  platformFee: number;
  heroAmount: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt?: string;
}
