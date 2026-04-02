import {
  Component,
  inject,
  signal,
  computed,
  OnInit,
  OnDestroy,
  ElementRef,
  viewChild,
  effect,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import {
  LucideAngularModule,
  ArrowLeft,
  Send,
} from 'lucide-angular';
import { ChatService } from '../chat.service';
import { AuthService } from '../../../core/auth/auth.service';
import { BreakpointService } from '../../../core/services/breakpoint.service';
import { MessageResponse, ConversationResponse } from '../../../core/models';
import { AvatarComponent } from '../../../shared/components/avatar/avatar.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { RelativeTimePipe } from '../../../shared/pipes/relative-time.pipe';

@Component({
  selector: 'app-chat-window',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    AvatarComponent,
    LoadingSpinnerComponent,
    RelativeTimePipe,
  ],
  template: `
    <div class="flex h-full flex-col bg-card">
      <!-- Header -->
      <div class="flex items-center gap-3 border-b border-border px-4 py-3">
        @if (breakpoint.isMobile()) {
          <button type="button" (click)="goBack()" class="shrink-0 rounded-lg p-1 hover:bg-muted transition-colors">
            <lucide-icon [img]="ArrowLeftIcon" [size]="20" class="text-foreground" />
          </button>
        }
        @if (conversation()) {
          <app-avatar
            [src]="conversation()!.otherParticipant.avatarUrl"
            [name]="otherName()"
            size="sm"
          />
          <div class="min-w-0 flex-1">
            <p class="font-medium text-foreground truncate">{{ otherName() }}</p>
            <p class="text-xs text-muted-foreground truncate">{{ conversation()!.jobTitle }}</p>
          </div>
        }
      </div>

      <!-- Messages -->
      @if (loading()) {
        <div class="flex-1">
          <app-loading-spinner [fullPage]="true" />
        </div>
      } @else {
        <div #messagesContainer class="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          @if (messages().length === 0) {
            <div class="flex h-full items-center justify-center">
              <p class="text-sm text-muted-foreground">No messages yet. Say hello!</p>
            </div>
          } @else {
            @for (msg of messages(); track msg.id) {
              <div [class]="msg.sender.id === currentUserId() ? 'flex justify-end' : 'flex justify-start'">
                <div class="flex max-w-[75%] gap-2" [class]="msg.sender.id === currentUserId() ? 'flex-row-reverse' : 'flex-row'">
                  <app-avatar
                    [src]="msg.sender.avatarUrl"
                    [name]="msg.sender.firstName + ' ' + msg.sender.lastName"
                    size="sm"
                    class="shrink-0 mt-1"
                  />
                  <div>
                    <div
                      class="rounded-2xl px-4 py-2 text-sm"
                      [class]="msg.sender.id === currentUserId()
                        ? 'bg-primary text-white rounded-br-sm'
                        : 'bg-muted text-foreground rounded-bl-sm'"
                    >
                      {{ msg.content }}
                    </div>
                    <p class="mt-0.5 text-[10px] text-muted-foreground" [class]="msg.sender.id === currentUserId() ? 'text-right' : 'text-left'">
                      {{ msg.createdAt | relativeTime }}
                    </p>
                  </div>
                </div>
              </div>
            }
          }
        </div>
      }

      <!-- Input area -->
      <div class="border-t border-border px-4 py-3">
        <form (ngSubmit)="sendMessage()" class="flex items-center gap-2">
          <input
            type="text"
            [(ngModel)]="newMessage"
            name="message"
            placeholder="Type a message..."
            class="flex-1 rounded-full border border-border bg-muted/50 px-4 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            [disabled]="sending()"
          />
          <button
            type="submit"
            [disabled]="!newMessage.trim() || sending()"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <lucide-icon [img]="SendIcon" [size]="18" />
          </button>
        </form>
      </div>
    </div>
  `,
})
export class ChatWindowComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly chatService = inject(ChatService);
  private readonly auth = inject(AuthService);
  readonly breakpoint = inject(BreakpointService);

  readonly messagesContainer = viewChild<ElementRef<HTMLDivElement>>('messagesContainer');

  readonly loading = signal(true);
  readonly sending = signal(false);
  readonly messages = signal<MessageResponse[]>([]);
  readonly conversation = signal<ConversationResponse | null>(null);
  newMessage = '';

  readonly currentUserId = computed(() => this.auth.userId());

  readonly otherName = computed(() => {
    const c = this.conversation();
    if (!c) return '';
    return `${c.otherParticipant.firstName} ${c.otherParticipant.lastName}`;
  });

  private pollInterval: ReturnType<typeof setInterval> | null = null;
  private conversationId = '';

  // Icon references
  readonly ArrowLeftIcon = ArrowLeft;
  readonly SendIcon = Send;

  constructor() {
    // Auto-scroll when messages change
    effect(() => {
      const msgs = this.messages();
      if (msgs.length > 0) {
        // schedule after render
        setTimeout(() => this.scrollToBottom(), 0);
      }
    });
  }

  async ngOnInit(): Promise<void> {
    this.conversationId = this.route.snapshot.paramMap.get('conversationId') ?? '';
    if (!this.conversationId) {
      this.router.navigate(['/dashboard/chat']);
      return;
    }

    await this.loadConversationAndMessages();
    this.loading.set(false);

    // Poll every 5 seconds
    this.pollInterval = setInterval(() => this.pollMessages(), 5000);
  }

  ngOnDestroy(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  async sendMessage(): Promise<void> {
    const content = this.newMessage.trim();
    if (!content || this.sending()) return;

    this.sending.set(true);
    try {
      const msg = await firstValueFrom(
        this.chatService.sendMessage(this.conversationId, content)
      );
      this.messages.update(prev => [...prev, msg]);
      this.newMessage = '';
    } catch {
      // send failed, keep message in input
    } finally {
      this.sending.set(false);
    }
  }

  goBack(): void {
    this.router.navigate(['/dashboard/chat']);
  }

  private async loadConversationAndMessages(): Promise<void> {
    try {
      const [conversationsPage, messagesPage] = await Promise.all([
        firstValueFrom(this.chatService.listConversations(0, 50)),
        firstValueFrom(this.chatService.getMessages(this.conversationId, 0, 100)),
      ]);

      const conv = conversationsPage.content.find(c => c.id === this.conversationId) ?? null;
      this.conversation.set(conv);

      // Messages come newest-first from API; reverse for chronological display
      this.messages.set([...messagesPage.content].reverse());
    } catch {
      // keep defaults
    }
  }

  private async pollMessages(): Promise<void> {
    try {
      const messagesPage = await firstValueFrom(
        this.chatService.getMessages(this.conversationId, 0, 100)
      );
      const reversed = [...messagesPage.content].reverse();
      // Only update if count changed to avoid unnecessary renders
      if (reversed.length !== this.messages().length) {
        this.messages.set(reversed);
      }
    } catch {
      // silent poll failure
    }
  }

  private scrollToBottom(): void {
    const el = this.messagesContainer()?.nativeElement;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }
}
