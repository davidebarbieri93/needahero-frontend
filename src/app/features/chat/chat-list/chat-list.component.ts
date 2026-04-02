import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  MessageSquare,
} from 'lucide-angular';
import { ChatService } from '../chat.service';
import { BreakpointService } from '../../../core/services/breakpoint.service';
import { ConversationResponse } from '../../../core/models';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';
import { TruncatePipe } from '../../../shared/pipes/truncate.pipe';

@Component({
  selector: 'app-chat-list',
  standalone: true,
  imports: [
    LucideAngularModule,
    AvatarComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    RelativeTimePipe,
    TruncatePipe,
  ],
  template: `
    <div [class]="containerClass()">
      <!-- Header -->
      <div class="border-b border-border px-4 py-3 sm:px-6">
        <h2 class="text-lg font-semibold text-foreground">Messages</h2>
      </div>

      @if (loading()) {
        <app-loading-spinner [fullPage]="true" />
      } @else if (conversations().length === 0) {
        <app-empty-state
          title="No conversations yet"
          message="Start a conversation from a job page to connect with customers or heroes."
        />
      } @else {
        <div class="divide-y divide-border overflow-y-auto">
          @for (conversation of conversations(); track conversation.id) {
            <button
              type="button"
              (click)="openConversation(conversation.id)"
              class="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-muted/50 transition-colors sm:px-6"
            >
              <app-avatar
                [src]="conversation.otherParticipant.avatarUrl"
                [name]="conversation.otherParticipant.firstName + ' ' + conversation.otherParticipant.lastName"
                size="md"
              />
              <div class="min-w-0 flex-1">
                <div class="flex items-center justify-between">
                  <p class="font-medium text-foreground truncate">
                    {{ conversation.otherParticipant.firstName }} {{ conversation.otherParticipant.lastName }}
                  </p>
                  @if (conversation.lastMessage) {
                    <span class="ml-2 shrink-0 text-xs text-muted-foreground">
                      {{ conversation.lastMessage.createdAt | relativeTime }}
                    </span>
                  }
                </div>
                <p class="mt-0.5 text-xs text-muted-foreground truncate">{{ conversation.jobTitle }}</p>
                @if (conversation.lastMessage) {
                  <p class="mt-1 text-sm text-muted-foreground truncate">
                    {{ conversation.lastMessage.content | truncate:60 }}
                  </p>
                }
              </div>
              @if (conversation.unreadCount && conversation.unreadCount > 0) {
                <span class="mt-1 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-white">
                  {{ conversation.unreadCount }}
                </span>
              }
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class ChatListComponent implements OnInit {
  private readonly chatService = inject(ChatService);
  private readonly breakpoint = inject(BreakpointService);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly conversations = signal<ConversationResponse[]>([]);

  readonly containerClass = computed(() =>
    this.breakpoint.isMobile()
      ? 'flex h-full flex-col bg-card'
      : 'flex h-full flex-col rounded-xl border border-border bg-card shadow-sm'
  );

  // Icon reference
  readonly MessageSquareIcon = MessageSquare;

  async ngOnInit(): Promise<void> {
    try {
      const page = await firstValueFrom(this.chatService.listConversations(0, 50));
      this.conversations.set(page.content);
    } catch {
      // keep empty list
    } finally {
      this.loading.set(false);
    }
  }

  openConversation(conversationId: string): void {
    this.router.navigate(['/dashboard/chat', conversationId]);
  }
}
