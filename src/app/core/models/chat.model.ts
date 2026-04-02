import { UserSummary } from './user.model';

export interface StartConversationRequest {
  otherUserId: string;
}

export interface ConversationResponse {
  id: string;
  jobId: string;
  jobTitle: string;
  otherParticipant: UserSummary;
  lastMessage?: MessageResponse;
  unreadCount?: number;
  createdAt: string;
}

export interface SendMessageRequest {
  content: string;
}

export interface MessageResponse {
  id: string;
  conversationId: string;
  sender: UserSummary;
  content: string;
  readByRecipient?: boolean;
  createdAt: string;
}
