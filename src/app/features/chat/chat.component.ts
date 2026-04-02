import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatListComponent } from './chat-list/chat-list.component';
import { BreakpointService } from '../../core/services/breakpoint.service';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [RouterOutlet, ChatListComponent],
  template: `
    <div class="flex h-[calc(100vh-8rem)] lg:h-[calc(100vh-4rem)]">
      <!-- Conversation list -->
      <div class="w-full lg:w-80 lg:border-r lg:border-border" [class.hidden]="!breakpoint.isDesktop()">
        <app-chat-list />
      </div>
      <!-- Chat content -->
      <div class="flex-1">
        <router-outlet />
      </div>
    </div>
  `,
})
export class ChatContainerComponent {
  readonly breakpoint = inject(BreakpointService);
}
