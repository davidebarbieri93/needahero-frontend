import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import {
  PagedResponse,
  ConversationResponse,
  MessageResponse,
} from '../../core/models';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly api = inject(ApiService);

  listConversations(page?: number, size?: number): Observable<PagedResponse<ConversationResponse>> {
    const params: Record<string, number> = {};
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<ConversationResponse>>('/conversations', params);
  }

  startConversation(jobId: string, otherUserId: string): Observable<ConversationResponse> {
    return this.api.post<ConversationResponse>(`/jobs/${jobId}/conversations`, { otherUserId });
  }

  getMessages(conversationId: string, page?: number, size?: number): Observable<PagedResponse<MessageResponse>> {
    const params: Record<string, number> = {};
    if (page !== undefined) params['page'] = page;
    if (size !== undefined) params['size'] = size;

    return this.api.get<PagedResponse<MessageResponse>>(`/conversations/${conversationId}/messages`, params);
  }

  sendMessage(conversationId: string, content: string): Observable<MessageResponse> {
    return this.api.post<MessageResponse>(`/conversations/${conversationId}/messages`, { content });
  }
}
